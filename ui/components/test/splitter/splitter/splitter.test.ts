import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import { at, drag, emulate, press } from "../../slider/pointer";
import {
	align,
	along,
	COARSE,
	expectPressable,
	FINE,
	hasButtons,
	holdLeft,
	inputOf,
	part,
	rootOf,
	said,
	seen,
	share,
	touch,
	touchScreen,
	useSplitterPage,
	widen,
} from "../page";
import type { SplitterCaseProps } from "./SplitterCase.uf.tsx";
import SplitterCase from "./SplitterCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
/** Wide enough for two panels, with 600px for both. */
const WIDTH = 612;
const NARROW = 300;
const LAYOUTS = [
	["side by side", { orientation: "horizontal", dir: "ltr" }],
	["right to left", { orientation: "horizontal", dir: "rtl" }],
	["one over the other", { orientation: "vertical", dir: "ltr" }],
	["one over the other, right to left", { orientation: "vertical", dir: "rtl" }],
] as const;

useSplitterPage();

describeTargets("splitter/splitter", () => {
	let view: Awaited<ReturnType<typeof mount>>;
	let root: HTMLElement;
	const open = async (props: SplitterCaseProps = {}, width = WIDTH) => {
		view = await mount(SplitterCase, { props });
		widen(view, width);
		root = rootOf(view);
		await expect.poll(() => inputOf(root)).not.toBeNull();
	};
	const control = (name: string) =>
		view.container.querySelector<HTMLElement>(`[data-test="${name}"]`)!;
	/** The app's own size, and whether it's folded. */
	const held = () => control("value").textContent.trim().replaceAll(/\s+/g, " ");
	const saved = () => control("saved").textContent.trim();
	const key = (keys: string) => userEvent.keyboard(keys);
	/** Shows the two buttons, by a press on the grip. */
	const pressGrip = async (of = root) => {
		await press(at(part(of, "grip"), 0.5));
		await expect.poll(() => hasButtons(of)).toBe(true);
	};
	const click = (name: string, of = root) => press(at(part(of, name), 0.5));
	/** Long enough for a change that shouldn't come. */
	const settle = () =>
		new Promise<void>((resolve) => {
			setTimeout(resolve, 60);
		});

	it("splitter/deterministic-dom: renders the same on every target", interactive, async () => {
		for (const scenario of ["default", "light", "rtl"] as const) {
			view = await mountScenario(SplitterCase, scenario);
			widen(view, WIDTH);
			await expect.poll(() => inputOf(rootOf(view))).not.toBeNull();
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it(
		"splitter/native-range, splitter/name and splitter/value-text: is a slider with a name, limits and a size",
		interactive,
		async () => {
			await open();
			const slider = page.getByRole("slider", { name: "File list width", exact: true });
			const read = () => {
				const input = slider.element() as HTMLInputElement;
				return [input.type, input.min, input.valueAsNumber, input.max, said(root)];
			};
			expect(read()).toEqual(["range", "20", 50, "80", "50%"]);
			expect(root.querySelector('[role="separator"]')).toBeNull();
			await userEvent.click(control("to-70"));
			await expect.poll(read).toEqual(["range", "20", 70, "80", "70%"]);
			inputOf(root).focus();
			await key("{ArrowLeft}");
			await expect.poll(read).toEqual(["range", "20", 65, "80", "65%"]);
			await drag(...along(root, -10, -25));
			await expect.poll(read).toEqual(["range", "20", 40, "80", "40%"]);
			await userEvent.click(control("to-95"));
			await expect.poll(read).toEqual(["range", "20", 80, "80", "80%"]);
		},
	);

	for (const [name, layout] of LAYOUTS) {
		it(
			`splitter/keyboard, splitter/follows-arrow and splitter/keeps-focus: takes each key, ${name}`,
			interactive,
			async () => {
				await open(layout);
				const vertical = layout.orientation === "vertical";
				const side = vertical ? "top" : "left";
				const place = () => part(root, "handle").getBoundingClientRect()[side];
				inputOf(root).focus();
				// The arrows along its way move the handle where they point.
				const [back, on] = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
				let from = place();
				await key(`{${on}}`);
				await expect.poll(place).toBeGreaterThan(from + 5);
				expect(share(root)).toBe(!vertical && layout.dir === "rtl" ? 45 : 55);
				from = place();
				await key(`{${back}}`);
				await expect.poll(place).toBeLessThan(from - 5);
				expect(share(root)).toBe(50);
				// The other two raise and lower the size, but one over the other they follow the page's direction.
				const [more, less] =
					layout.dir === "rtl" ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
				const rest = vertical
					? { [more]: 55, [less]: 50, PageDown: 70, PageUp: 50 }
					: { ArrowUp: 55, ArrowDown: 50, PageUp: 70, PageDown: 50 };
				for (const [name, value] of Object.entries({ ...rest, End: 80, Home: 20 })) {
					await key(`{${name}}`);
					await expect.poll(() => share(root), { message: name }).toBe(value);
					expect(document.activeElement, name).toBe(inputOf(root));
				}
			},
		);
	}

	it(
		"splitter/keyboard: steps by the app's step, and by 1 for one that's no use",
		interactive,
		async () => {
			for (const [step, next] of [
				[2, 52],
				[0, 51],
				[-5, 51],
			] as const) {
				await open({ step });
				inputOf(root).focus();
				await key("{ArrowRight}");
				await expect.poll(() => share(root)).toBe(next);
				await pressGrip();
				await click("increase");
				await expect.poll(() => share(root)).toBe(2 * next - 50);
				await view.unmount();
			}
		},
	);

	it(
		"splitter/modifier-keys: leaves a key with a modifier to the browser",
		interactive,
		async () => {
			await open({ foldable: "start" });
			let prevented = 0;
			const hear = (event: KeyboardEvent) => {
				prevented += Number(event.defaultPrevented);
				// The browser would leave the page for some of them.
				event.preventDefault();
			};
			window.addEventListener("keydown", hear);
			try {
				inputOf(root).focus();
				for (const modifier of ["Control", "Meta", "Alt", "Shift"]) {
					for (const name of ["ArrowRight", "ArrowLeft", "PageUp", "Home", "End", "Escape"]) {
						inputOf(root).dispatchEvent(
							new KeyboardEvent("keydown", {
								key: name,
								bubbles: true,
								cancelable: true,
								[`${modifier === "Control" ? "ctrl" : modifier.toLowerCase()}Key`]: true,
							}),
						);
					}
				}
				await key("{Shift>}{ArrowRight}{/Shift}");
			} finally {
				window.removeEventListener("keydown", hear);
			}
			await settle();
			expect([prevented, share(root)]).toEqual([0, 50]);
		},
	);

	it("splitter/no-submit: Enter never sends the form around it", interactive, async () => {
		let sent = 0;
		const stop = (event: Event) => {
			sent += 1;
			event.preventDefault();
		};
		document.addEventListener("submit", stop, true);
		try {
			for (const foldable of [undefined, "start"] as const) {
				await open({ foldable });
				inputOf(root).focus();
				await key("{Enter}");
				await key("{Shift>}{Enter}{/Shift}");
				await key("{Control>}{Enter}{/Control}");
				await settle();
				expect(sent).toBe(0);
				expect(root.dataset.folded).toBe(foldable);
				// The same key sends it from a field, so the form does send.
				control("note").focus();
				await key("{Enter}");
				await expect.poll(() => sent).toBe(1);
				sent = 0;
				await view.unmount();
			}
		} finally {
			document.removeEventListener("submit", stop, true);
		}
	});

	it("splitter/limits: stops at both limits, by key, press and drag", interactive, async () => {
		await open({ min: 30, max: 65 });
		inputOf(root).focus();
		await key("{End}");
		await expect.poll(() => share(root)).toBe(65);
		await key("{ArrowRight}");
		await settle();
		expect(share(root)).toBe(65);
		await drag(...along(root, -20, -60));
		await expect.poll(() => share(root)).toBe(30);
		await key("{PageDown}");
		await settle();
		expect([share(root), seen(root), root.dataset.folded]).toEqual([30, 30, undefined]);
	});

	it("splitter/drag: follows a mouse and a finger, in each layout", interactive, async () => {
		for (const [name, layout] of LAYOUTS) {
			await open(layout);
			// Down is down in every language.
			const sign = layout.orientation === "horizontal" && layout.dir === "rtl" ? -1 : 1;
			await drag(...along(root, 5 * sign, 12 * sign));
			await expect.poll(() => share(root), { message: name }).toBeCloseTo(62, 0);
			expect(seen(root), name).toBe(Math.round(share(root)));
			await touchScreen(true);
			await touch(...along(root, -5 * sign, -10 * sign, -20 * sign));
			await expect.poll(() => share(root), { message: name }).toBeCloseTo(42, 0);
			await touchScreen(false);
			await view.unmount();
		}
	});

	it(
		"splitter/drag-keeps-going: goes on over a frame and outside the Splitter, and selects no text",
		interactive,
		async () => {
			await open({ kind: "frame" });
			const [from, over] = along(root, 20);
			const outside = { x: over.x, y: root.getBoundingClientRect().bottom + 60 };
			await drag(from, over, outside);
			await expect.poll(() => share(root)).toBeCloseTo(70, 0);
			expect(getSelection()!.toString()).toBe("");
			// It ended out there, so the pointer moves nothing now.
			const { left, top } = root.getBoundingClientRect();
			part(root, "handle").dispatchEvent(
				new PointerEvent("pointermove", { pointerId: 1, clientX: left, clientY: top }),
			);
			await settle();
			expect(share(root)).toBeCloseTo(70, 0);
		},
	);

	it(
		"splitter/drag-keeps-going: ends on a cancel, and ignores a second finger",
		interactive,
		async () => {
			await open();
			const handle = part(root, "handle");
			// No real pointer has these ids, so there's none to capture.
			handle.setPointerCapture = () => {};
			const [from, to, far] = along(root, 10, 25);
			const send = (type: string, pointerId: number, { x, y }: { x: number; y: number }) =>
				handle.dispatchEvent(
					new PointerEvent(type, {
						pointerId,
						clientX: x,
						clientY: y,
						bubbles: true,
						cancelable: true,
					}),
				);
			send("pointerdown", 21, from);
			send("pointermove", 21, to);
			await expect.poll(() => share(root)).toBeCloseTo(60, 0);
			send("pointerdown", 22, from);
			send("pointermove", 22, far);
			send("pointerup", 22, far);
			await settle();
			expect(share(root)).toBeCloseTo(60, 0);
			expect(saved()).toBe("");
			send("pointercancel", 21, to);
			await expect.poll(saved).toMatch(/^(60|59\.\d+|60\.\d+)$/);
			send("pointermove", 21, far);
			await settle();
			expect(share(root)).toBeCloseTo(60, 0);
			expect(hasButtons(root)).toBe(false);
		},
	);

	it(
		"splitter/press-is-not-a-drag: resizes nothing for a press or a wobble",
		interactive,
		async () => {
			await open();
			const from = at(part(root, "grip"), 0.5);
			await drag(from, { x: from.x + 3, y: from.y }, { x: from.x - 3, y: from.y + 2 });
			await expect.poll(() => hasButtons(root)).toBe(true);
			await settle();
			expect([share(root), saved()]).toEqual([50, ""]);
		},
	);

	it("splitter/press-steps: steps with two buttons, to each limit", interactive, async () => {
		for (const [name, layout] of LAYOUTS) {
			await open({ ...layout, min: 40, max: 60 });
			expect(hasButtons(root), name).toBe(false);
			await pressGrip();
			for (const [button, value] of [
				["increase", 55],
				["increase", 60],
				["decrease", 55],
				["decrease", 50],
				["decrease", 45],
				["decrease", 40],
			] as const) {
				await click(button);
				await expect.poll(() => share(root), { message: `${name}, ${button}` }).toBe(value);
				expect(document.activeElement).toBe(inputOf(root));
			}
			await view.unmount();
		}
	});

	it(
		"splitter/press-steps: each button's arrow points where it moves the handle",
		interactive,
		async () => {
			/** Where the arrow's tip is from the middle of its icon, on the screen. */
			const points = (name: "decrease" | "increase", side: "x" | "y") => {
				const icon = part(root, name).querySelector("path") as SVGPathElement;
				const onScreen = (x: number) => new DOMPoint(x, 12).matrixTransform(icon.getScreenCTM()!);
				return Math.sign(onScreen(name === "decrease" ? 9 : 15)[side] - onScreen(12)[side]);
			};
			for (const [name, layout] of LAYOUTS) {
				await open(layout);
				const side = layout.orientation === "vertical" ? "y" : "x";
				await pressGrip();
				for (const button of ["increase", "decrease"] as const) {
					const place = () => part(root, "handle").getBoundingClientRect()[side];
					const from = place();
					const way = points(button, side);
					expect(way, `${name}, ${button}`).not.toBe(0);
					await click(button);
					await expect
						.poll(() => Math.sign(Math.round(place() - from)), { message: `${name}, ${button}` })
						.toBe(way);
				}
				await view.unmount();
			}
		},
	);

	it("splitter/press-steps: shows them for a click with no pointer", interactive, async () => {
		await open();
		part(root, "handle").click();
		await expect.poll(() => hasButtons(root)).toBe(true);
		expect(document.activeElement).toBe(inputOf(root));
	});

	it(
		"splitter/button-names and splitter/buttons-not-stops: are named, off at a limit and no Tab stops",
		interactive,
		async () => {
			await open({ value: 80 });
			await pressGrip();
			const [less, more] = [part(root, "decrease"), part(root, "increase")];
			for (const [button, name] of [
				[less, "Decrease File list width"],
				[more, "Increase File list width"],
			] as const) {
				expect([button.localName, button.getAttribute("type")]).toEqual(["button", "button"]);
				await expect.element(button).toHaveAccessibleName(name);
			}
			expect([less.ariaDisabled, more.ariaDisabled]).toEqual([null, "true"]);
			await click("increase");
			await settle();
			expect([share(root), saved()]).toEqual([80, ""]);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await userEvent.tab();
			expect(document.activeElement).toBe(control("note"));
			await userEvent.tab({ shift: true });
			expect(document.activeElement).toBe(inputOf(root));
		},
	);

	it("splitter/buttons-leave: go for Escape, for focus and for a drag", interactive, async () => {
		await open();
		const gone = () => expect.poll(() => hasButtons(root)).toBe(false);
		await pressGrip();
		await key("{Escape}");
		await gone();
		expect(document.activeElement).toBe(inputOf(root));
		await pressGrip();
		await userEvent.tab();
		await gone();
		await pressGrip();
		await drag(...along(root, 5, 10));
		await gone();
		// With no buttons to hide, the key is the page's, like for a dialog around it.
		let escape = false;
		const hear = (event: KeyboardEvent) => {
			escape = !event.defaultPrevented;
		};
		window.addEventListener("keydown", hear, { once: true });
		await key("{Escape}");
		expect(escape).toBe(true);
	});

	for (const [foldable, past, back] of [
		["start", "ArrowLeft", "ArrowRight"],
		["end", "ArrowRight", "ArrowLeft"],
	] as const) {
		it(
			`splitter/folds, splitter/way-back and splitter/keeps-focus: folds the ${foldable} panel by key, press and drag`,
			interactive,
			async () => {
				await open({ foldable, value: 45 });
				const folded = () => expect.poll(() => root.dataset.folded).toBe(foldable);
				const unfolded = async (value: number) => {
					await expect.poll(() => root.dataset.folded).toBeUndefined();
					expect(share(root)).toBe(value);
					expect(document.activeElement).toBe(inputOf(root));
				};
				const edge = foldable === "start" ? 0 : 100;
				inputOf(root).focus();
				await key("{Enter}");
				await folded();
				expect([said(root), inputOf(root).valueAsNumber]).toEqual(["Folded", edge]);
				expect(getComputedStyle(part(root, foldable)).display).toBe("none");
				expect(part(root, "handle").getBoundingClientRect().width).toBeGreaterThan(0);
				expect(document.activeElement).toBe(inputOf(root));
				await key("{Enter}");
				await unfolded(45);

				// A step past the limit folds it, and one the other way brings it back at the limit.
				const limit = foldable === "start" ? 20 : 80;
				await key(foldable === "start" ? "{Home}" : "{End}");
				await expect.poll(() => share(root)).toBe(limit);
				await key(`{${past}}`);
				await folded();
				await key(`{${back}}`);
				await unfolded(limit);

				// By key, and back by a press on the grip and then a button, at the Splitter's edge.
				await userEvent.click(control("to-70"));
				await expect.poll(() => share(root)).toBe(70);
				inputOf(root).focus();
				await key("{Enter}");
				await folded();
				await pressGrip();
				await click(foldable === "start" ? "increase" : "decrease");
				await unfolded(70);

				// A drag past half the limit folds it, and it comes back at the size from before the drag.
				await drag(
					...along(root, foldable === "start" ? -20 : 10, foldable === "start" ? -65 : 27),
				);
				await folded();
				await key("{Enter}");
				await unfolded(70);
			},
		);
	}

	it(
		"splitter/folds: folds and comes back in the same drag, and stops at the limit before half of it",
		interactive,
		async () => {
			await open({ foldable: "start" });
			const states: Array<string> = [];
			const watcher = new MutationObserver(() => {
				const state = root.dataset.folded ?? "open";
				if (states.at(-1) !== state) {
					states.push(state);
				}
			});
			watcher.observe(root, { attributes: true });
			await drag(...along(root, -20, -45, -48, -20, -10));
			await expect.poll(() => share(root)).toBeCloseTo(40, 0);
			watcher.disconnect();
			expect(states).toEqual(["open", "start", "open"]);
			await expect.poll(saved).toMatch(/^\S+$/);
			await drag(...along(root, -20, -28));
			await expect.poll(() => share(root)).toBe(20);
			expect(root.dataset.folded).toBeUndefined();
		},
	);

	it(
		"splitter/folds: folds the end panel half way past its limit, and no sooner",
		interactive,
		async () => {
			await open({ foldable: "end" });
			await drag(...along(root, 20, 36));
			await expect.poll(() => share(root)).toBe(80);
			await settle();
			expect(root.dataset.folded).toBeUndefined();
			await drag(...along(root, 5, 12));
			await expect.poll(() => root.dataset.folded).toBe("end");
		},
	);

	it(
		"splitter/buttons-not-stops: a button that can still fold a panel, or bring it back, is on",
		interactive,
		async () => {
			for (const [foldable, value, folds, opens] of [
				["start", 20, "decrease", "increase"],
				["end", 80, "increase", "decrease"],
			] as const) {
				await open({ foldable, value });
				await pressGrip();
				const off = () => [folds, opens].map((name) => part(root, name).ariaDisabled);
				expect(off(), foldable).toEqual([null, null]);
				await click(folds);
				await expect.poll(() => root.dataset.folded).toBe(foldable);
				await expect.poll(off, { message: foldable }).toEqual(["true", null]);
				await click(opens);
				await expect.poll(() => root.dataset.folded).toBeUndefined();
				await expect.poll(off, { message: foldable }).toEqual([null, null]);
				await view.unmount();
			}
		},
	);

	it(
		"splitter/way-back: Home and End bring a folded panel back, at a limit",
		interactive,
		async () => {
			for (const foldable of ["start", "end"] as const) {
				for (const [name, limit] of [
					["Home", 20],
					["End", 80],
				] as const) {
					await open({ foldable, folded: true });
					inputOf(root).focus();
					await key(`{${name}}`);
					await expect.poll(() => root.dataset.folded, { message: name }).toBeUndefined();
					expect(share(root)).toBe(limit);
					await view.unmount();
				}
			}
		},
	);

	it(
		"splitter/forced-colors: keeps the grip's color while people point at it and drag it",
		interactive,
		async () => {
			await open();
			await emulate({ name: "forced-colors", value: "active" });
			try {
				const system = document.createElement("i");
				system.style.background = "ButtonText";
				view.container.append(system);
				const wanted = getComputedStyle(system).backgroundColor;
				const bar = () => getComputedStyle(part(root, "grip"), "::before").backgroundColor;
				expect(bar()).toBe(wanted);
				const heard: Array<string> = [];
				const note = (event: Event) => {
					const { type } = event;
					const pressed = part(root, "handle").matches(":active");
					heard.push(`${type}${pressed ? ", pressed" : ""}: ${bar()}`);
				};
				await userEvent.hover(part(root, "handle"), { force: true });
				expect(part(root, "handle").matches(":hover")).toBe(true);
				expect(bar()).toBe(wanted);
				part(root, "handle").addEventListener("pointermove", note);
				await drag(...along(root, 5, 10));
				expect(new Set(heard)).toContain(`pointermove, pressed: ${wanted}`);
				expect(heard.every((line) => line.endsWith(wanted))).toBe(true);
				system.remove();
			} finally {
				await emulate();
			}
		},
	);

	it("splitter/folds: folds nothing when no panel can", interactive, async () => {
		await open();
		inputOf(root).focus();
		await key("{Enter}{Home}{ArrowLeft}");
		await expect.poll(() => share(root)).toBe(20);
		await settle();
		expect(root.dataset.folded).toBeUndefined();
	});

	it("splitter/held-key-stops: a held key stops at the limit", interactive, async () => {
		await open({ foldable: "start", value: 35 });
		inputOf(root).focus();
		let repeats = 0;
		inputOf(root).addEventListener("keydown", (event) => {
			repeats += Number(event.repeat);
		});
		await holdLeft(5);
		expect(repeats).toBe(5);
		await expect.poll(() => share(root)).toBe(20);
		await settle();
		expect(root.dataset.folded).toBeUndefined();
		// Each step of it is a change of its own.
		expect(saved()).toBe("30 25 20");
		await key("{ArrowLeft}");
		await expect.poll(() => root.dataset.folded).toBe("start");
	});

	it("splitter/folded-focus: moves focus from the panel to the handle", interactive, async () => {
		await open({ foldable: "start", value: 35 });
		const link = part(root, "start").querySelector("a")!;
		link.focus();
		// The app folds it, with no press that takes focus.
		control("fold").click();
		await expect.poll(() => root.dataset.folded).toBe("start");
		await expect.poll(() => document.activeElement).toBe(inputOf(root));
		await userEvent.tab({ shift: true });
		expect(document.activeElement).not.toBe(link);
		control("note").focus();
		control("fold").click();
		await expect.poll(() => root.dataset.folded).toBeUndefined();
		control("fold").click();
		await expect.poll(() => root.dataset.folded).toBe("start");
		expect(document.activeElement).toBe(control("note"));
	});

	it("splitter/assistive-steps: takes a change of the range as one step", interactive, async () => {
		await open({ foldable: "start" });
		// What a screen reader does: the value moves by the range's own step, with no key.
		const nudge = (way: "stepUp" | "stepDown") => {
			inputOf(root)[way]();
			inputOf(root).dispatchEvent(new Event("input", { bubbles: true }));
			inputOf(root).dispatchEvent(new Event("change", { bubbles: true }));
		};
		const read = () => [share(root), inputOf(root).valueAsNumber, said(root)];
		nudge("stepUp");
		await expect.poll(read).toEqual([55, 55, "55%"]);
		nudge("stepDown");
		await expect.poll(read).toEqual([50, 50, "50%"]);
		await expect.poll(saved).toBe("55 50");
		inputOf(root).focus();
		await key("{Home}");
		await expect.poll(read).toEqual([20, 20, "20%"]);
		nudge("stepDown");
		await expect.poll(read).toEqual([20, 0, "Folded"]);
		nudge("stepUp");
		await expect.poll(read).toEqual([20, 20, "20%"]);
	});

	it("splitter/controllable: works bound and not, and starts at 50", interactive, async () => {
		await open({ loose: true, foldable: "start" });
		expect(share(root)).toBe(50);
		inputOf(root).focus();
		await key("{ArrowRight}");
		await expect.poll(() => share(root)).toBe(55);
		await key("{Enter}");
		await expect.poll(() => root.dataset.folded).toBe("start");
		await view.unmount();
		await open({ foldable: "start" });
		await userEvent.click(control("to-70"));
		await expect.poll(() => share(root)).toBe(70);
		inputOf(root).focus();
		await key("{ArrowRight}");
		await expect.poll(held).toBe("75 open");
		await key("{Enter}");
		await expect.poll(held).toBe("75 folded");
	});

	it("splitter/controllable: lets the app cap a change, or refuse it", interactive, async () => {
		await open({ cap: 60 });
		inputOf(root).focus();
		await key("{End}");
		await expect.poll(() => [share(root), inputOf(root).valueAsNumber]).toEqual([60, 60]);
		await expect.poll(saved).toBe("60");
		await view.unmount();
		await open({ refuse: true });
		inputOf(root).stepUp();
		inputOf(root).dispatchEvent(new Event("input", { bubbles: true }));
		await settle();
		await expect
			.poll(() => [share(root), inputOf(root).valueAsNumber, said(root)])
			.toEqual([50, 50, "50%"]);
		await drag(...along(root, 10, 20));
		await settle();
		await expect.poll(() => [share(root), inputOf(root).valueAsNumber]).toEqual([50, 50]);
		expect(saved()).toBe("");
	});

	it("splitter/commits-once: once for each change by people, at its end", interactive, async () => {
		await open({ foldable: "start" });
		const [from, ...rest] = along(root, 4, 8, 12, 20);
		await drag(from, ...rest);
		await expect.poll(() => share(root)).toBeCloseTo(70, 0);
		await expect.poll(saved).toMatch(/^\S+$/);
		// The app's own change, a drag back to where it began and a key that goes nowhere say nothing.
		await userEvent.click(control("to-70"));
		await expect.poll(() => share(root)).toBe(70);
		const first = saved();
		const [start, away] = along(root, 5);
		await drag(start, away, start);
		await settle();
		expect([share(root), saved()]).toEqual([70, first]);
		inputOf(root).focus();
		await key("{End}");
		await expect.poll(saved).toBe(`${first} 80`);
		await key("{End}{ArrowRight}");
		await settle();
		expect(saved()).toBe(`${first} 80`);
		await pressGrip();
		await click("decrease");
		await expect.poll(saved).toBe(`${first} 80 75`);
		await key("{Enter}");
		await expect.poll(saved).toBe(`${first} 80 75 75-folded`);
	});

	it(
		"splitter/nested: moves one handle, and the inner one keeps its share",
		interactive,
		async () => {
			await open({ kind: "splitter" }, 900);
			const inner = rootOf(view, 1);
			await expect.poll(() => inputOf(inner)).not.toBeNull();
			const sizes = () => [Math.round(share(root)), Math.round(share(inner))];
			const from = seen(inner);
			await pressGrip(inner);
			expect(hasButtons(root)).toBe(false);
			await click("increase", inner);
			await expect.poll(sizes).toEqual([50, 55]);
			await key("{ArrowDown}");
			await expect.poll(sizes).toEqual([50, 60]);
			await drag(...along(inner, -10, -20));
			await expect.poll(sizes).toEqual([50, 40]);
			await expect.poll(() => control("inner").textContent.trim().split(" ").length).toBe(3);
			expect(saved()).toBe("");
			inputOf(root).focus();
			await key("{ArrowLeft}");
			await expect.poll(sizes).toEqual([45, 40]);
			await drag(...along(root, -5, -10));
			await expect.poll(sizes).toEqual([35, 40]);
			expect([from, seen(inner)]).toEqual([50, 40]);
		},
	);

	it("splitter/any-content: leaves a panel's own keys and presses alone", interactive, async () => {
		await open({ foldable: "end" });
		await userEvent.click(control("note"));
		await key("ab{ArrowLeft}c{Home}d");
		expect((control("note") as HTMLInputElement).value).toBe("dacb");
		expect([share(root), hasButtons(root), root.dataset.folded]).toEqual([50, false, undefined]);
		await view.unmount();
		await open({ kind: "frame" });
		expect(part(root, "end").querySelector("iframe")).not.toBeNull();
	});

	it(
		"splitter/panels-scroll: scrolls what doesn't fit, with text twice as large",
		interactive,
		async () => {
			document.documentElement.style.fontSize = "32px";
			await open({ kind: "tall", look: "case-low" }, 1300);
			const end = part(root, "end");
			expect(end.scrollHeight).toBeGreaterThan(end.clientHeight + 20);
			end.scrollTo(0, end.scrollHeight);
			const last = end.querySelector("a")!.getBoundingClientRect();
			expect(last.bottom).toBeLessThanOrEqual(end.getBoundingClientRect().bottom + 1);
			// The page's own class sets its height.
			expect(root.getBoundingClientRect().height).toBe(200);
		},
	);

	it(
		"splitter/stacks, splitter/no-handle-when-stacked and splitter/fits-screen: shows both on a page of 320px",
		interactive,
		async () => {
			await page.viewport(320, 700);
			await expect.poll(() => window.innerWidth).toBe(320);
			for (const folded of [false, true]) {
				await open({ foldable: "start", folded }, NARROW);
				const [start, end] = ["start", "end"].map((name) =>
					part(root, name).getBoundingClientRect(),
				);
				expect(start!.height).toBeGreaterThan(0);
				expect(end!.top).toBeGreaterThan(start!.bottom);
				expect(start!.width).toBeCloseTo(root.clientWidth, 0);
				expect(getComputedStyle(part(root, "handle")).display).toBe("none");
				expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
				const link = part(root, "start").querySelector("a")!;
				link.focus();
				expect(document.activeElement).toBe(link);
				await userEvent.tab();
				expect(document.activeElement).toBe(control("note"));
				await view.unmount();
			}
		},
	);

	it("splitter/no-motion: is at its new size in the next frame", interactive, async () => {
		await open();
		inputOf(root).focus();
		await key("{End}");
		await expect.poll(() => share(root)).toBe(80);
		expect(seen(root)).toBe(80);
		expect(root.getAnimations({ subtree: true })).toEqual([]);
	});

	it(
		"splitter/stays-inside and splitter/target-size: has a whole square to press at each edge",
		interactive,
		async () => {
			for (const coarse of [false, true]) {
				await touchScreen(coarse);
				const size = coarse ? COARSE : FINE;
				for (const orientation of ["horizontal", "vertical"] as const) {
					for (const dir of ["ltr", "rtl"] as const) {
						for (const foldable of ["start", "end"] as const) {
							await open({ orientation, dir, foldable });
							align(root);
							const names = ["grip", "decrease", "increase"];
							await pressGrip();
							for (const name of names) {
								expectPressable(root, name, size);
							}
							await key("{Enter}");
							await expect.poll(() => root.dataset.folded).toBe(foldable);
							for (const name of names) {
								expectPressable(root, name, size);
							}
							expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
							await view.unmount();
						}
					}
				}
			}
		},
	);

	it("splitter/stays-inside: keeps the least height its buttons need", interactive, async () => {
		await open();
		// The panels are short, so the height is the stylesheet's own.
		expect(root.getBoundingClientRect().height).toBeGreaterThanOrEqual(96);
		await touchScreen(true);
		expect(root.getBoundingClientRect().height).toBeGreaterThanOrEqual(136);
	});

	it("splitter/dev-warnings: warns about each mistake, once", interactive, async () => {
		allowConsole(/^\[ISplitter\] /, "each case makes a mistake the Splitter warns about");
		const heard = async (props: SplitterCaseProps) => {
			const from = capturedConsole().length;
			await open(props);
			await settle();
			await view.unmount();
			return capturedConsole()
				.slice(from)
				.map(({ message }) => message)
				.filter((message) => message.startsWith("[ISplitter]"));
		};
		const one = (text: string): Array<unknown> => [expect.stringContaining(text)];
		expect(await heard({ orientation: "vertical", foldable: "start", folded: true })).toEqual([]);
		expect(await heard({ label: " " })).toEqual(one("has no label"));
		expect(await heard({ min: 60, max: 60 })).toEqual(one("isn't above its min of 60"));
		expect(await heard({ folded: true })).toEqual(one("foldable names no panel"));
		expect(await heard({ orientation: "vertical", look: "case-flat" })).toEqual(
			one("has no height"),
		);
	});
});
