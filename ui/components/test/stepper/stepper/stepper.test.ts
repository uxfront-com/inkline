import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";

import StepperCase from "./StepperCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
const WIDE = 1024;
const NARROW = 320;

// The test page loads no styles, and the recipe lays the steps out. Spec files share a page, so the
// stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
	await page.viewport(WIDE, 800);
});
afterAll(() => sheet?.remove());
afterEach(async () => {
	document.documentElement.removeAttribute("dir");
	if (window.innerWidth !== WIDE) {
		await page.viewport(WIDE, 800);
	}
});

type Page = Pick<View, "container">;
const roots = (view: Page) => [...view.container.querySelectorAll<HTMLElement>(".stepper")];
const root = (view: Page) => roots(view)[0]!;
const list = (view: Page) => root(view).querySelector<HTMLElement>('[data-slot="list"]')!;
const details = (view: Page) => root(view).querySelector<HTMLDetailsElement>("details")!;
const trigger = (view: Page) => root(view).querySelector<HTMLElement>("summary")!;
const steps = (view: Page) => [...root(view).querySelectorAll<HTMLElement>("li")];
const part = (step: Element, slot: string) =>
	step.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;
const control = (view: Page, index: number) => part(steps(view)[index]!, "control");
const current = (view: Page) =>
	steps(view).flatMap((step, index) =>
		step.querySelector('[aria-current="step"]') ? [index] : [],
	);
const spoken = (step: Element) =>
	`${part(step, "label").textContent}${part(step, "state").textContent}`;
const heard = (view: Page) => steps(view).map((step) => spoken(step));
const bound = (view: Page) => view.container.querySelector("output")!.textContent;
const settle = () => new Promise((done) => setTimeout(done, 50));

/** Whether people can see it: it has a size, and isn't clipped away. */
const shows = (el: Element) => {
	const box = el.getBoundingClientRect();
	return box.width > 2 && box.height > 2 && getComputedStyle(el).clipPath === "none";
};
const named = (view: Page) => [
	...root(view).querySelectorAll<HTMLElement>('[data-slot="label"], [data-slot="note"]'),
];
const seen = (view: Page) =>
	named(view)
		.filter(shows)
		.map((el) => el.textContent);
/** What tells a step from the others, with its color, its number and its name left out. */
const look = (step: HTMLElement) => {
	const mark = getComputedStyle(part(step, "marker"));
	const label = part(step, "label");
	const note = step.querySelector('[data-slot="note"]');
	return JSON.stringify([
		step.querySelector("svg path")?.getAttribute("d"),
		mark.borderTopStyle,
		mark.borderTopWidth,
		shows(label) ? getComputedStyle(label).fontWeight : "",
		note && shows(note) ? note.textContent : "",
	]);
};
/** The harness shrinks to its content, and the layout goes by the Stepper's own width. */
const setWidth = (view: Page, width: number) => {
	root(view).style.width = `${width}px`;
};
/** The rules the stylesheet would apply to the Stepper in forced colors, which this browser lacks. */
const forced = () =>
	[...(sheet as HTMLStyleElement).sheet!.cssRules]
		.map((rule) => rule.cssText)
		.filter((rule) => rule.startsWith(".stepper") && rule.includes("forced-colors"));

// The browser's debugging protocol makes a real touch. It counts from the outer page's corner, and
// the test page is in a frame, which can be scaled.
async function tap(element: Element) {
	const { left, top, width, height } = element.getBoundingClientRect();
	const frame = window.frameElement as HTMLElement | null;
	const box = frame?.getBoundingClientRect();
	const scale = frame && box ? box.width / frame.offsetWidth : 1;
	const at = {
		x: (box?.left ?? 0) + (left + width / 2) * scale,
		y: (box?.top ?? 0) + (top + height / 2) * scale,
	};
	await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true });
	try {
		await cdp().send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] });
		await cdp().send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
	} finally {
		await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
	}
}
/** Each way people press a step. */
const presses = {
	"a click": (element: HTMLElement) => userEvent.click(element),
	"a tap": tap,
	Enter: async (element: HTMLElement) => {
		element.focus();
		await userEvent.keyboard("{Enter}");
	},
	Space: async (element: HTMLElement) => {
		element.focus();
		await userEvent.keyboard(" ");
	},
};

describeTargets("stepper/stepper", () => {
	it("renders the same on every target", async () => {
		for (const scenario of [
			"place",
			"links",
			"long",
			"words",
			"unbound",
			"fresh",
			"both",
			"attributes",
		] as const) {
			const view = await mountScenario(StepperCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("stepper/state-words: each state is in the step's text, with the words that show first", async () => {
		const view = await mountScenario(StepperCase, "place");
		expect(heard(view)).toEqual([
			"Cart, done",
			"Address, needs a fix",
			"Delivery, current step",
			"Gift note, optional, not done yet",
			"Payment, not done yet",
		]);
		expect(new Set(steps(view).map((step) => part(step, "state").textContent)).size).toBe(5);
		await view.unmount();

		const both = await mountScenario(StepperCase, "both");
		expect(roots(both).map((one) => [...one.querySelectorAll("li")].map(spoken))).toEqual([
			[
				"Cart, done",
				"Address, done, current step",
				"Payment, needs a fix",
				"Gift note, optional, needs a fix",
			],
			[
				"Cart, done",
				"Address, done",
				"Payment, needs a fix, current step",
				"Gift note, optional, needs a fix",
			],
		]);
	});

	it("stepper/state-words: labels translates every word", async () => {
		const view = await mountScenario(StepperCase, "words");
		expect(heard(view)).toEqual([
			"Warenkorb, erledigt, aktueller Schritt",
			"Adresse, freiwillig, bitte korrigieren",
			"Zahlung, noch offen",
		]);
		expect(part(steps(view)[1]!, "note").textContent).toBe("freiwillig, bitte korrigieren");
		expect(trigger(view).textContent.replaceAll(/\s+/g, " ").trim()).toBe(
			"Schritt 1 von 3 Warenkorb Adresse, bitte korrigieren",
		);
	});

	it("stepper/one-current: one step is current, and a value no step has shows the first", async () => {
		allowConsole(/^\[IStepper\] /, "two of the scenarios make a mistake it warns about");
		for (const [scenario, index] of [
			["place", 2],
			["links", 1],
			["unbound", 0],
			["unknown", 0],
			["repeated", 0],
		] as const) {
			const view = await mountScenario(StepperCase, scenario);
			expect(current(view), scenario).toEqual([index]);
			expect(root(view).querySelectorAll("[aria-current]"), scenario).toHaveLength(1);
			expect(root(view).querySelectorAll("[data-current]"), scenario).toHaveLength(1);
			await view.unmount();
		}
	});

	it("stepper/current-step: aria-current is on the link, the button or the text, never on the <li>", async () => {
		for (const [scenario, element] of [
			["place", "button"],
			["links", "span"],
			["both", "button"],
		] as const) {
			const view = await mountScenario(StepperCase, scenario);
			const marked = root(view).querySelector<HTMLElement>("[aria-current]")!;
			expect(marked.localName, scenario).toBe(element);
			expect(marked.getAttribute("aria-current")).toBe("step");
			expect(marked.dataset.slot).toBe("control");
			await view.unmount();
		}
	});

	it(
		"stepper/current-step: the mark stays on its step when the steps before it change",
		interactive,
		async () => {
			const view = await mountScenario(StepperCase, "branch");
			const toggle = view.container.querySelector("#gift")!;
			const marked = () => ({
				control: current(view).map((index) => part(steps(view)[index]!, "label").textContent),
				step: steps(view)
					.filter((step) => step.dataset.current !== undefined)
					.map((step) => part(step, "label").textContent),
				words: heard(view).filter((words) => words.endsWith("current step")),
			});
			const onAddress = {
				control: ["Address"],
				step: ["Address"],
				words: ["Address, current step"],
			};
			expect(marked()).toEqual(onAddress);

			await userEvent.click(toggle);
			await expect.poll(() => steps(view).length).toBe(4);
			await settle();
			expect(marked()).toEqual(onAddress);
			const numbers = steps(view).map((step) => part(step, "number").textContent);
			expect(numbers).toEqual(["1", "2", "3", "4"]);
			// The first step kept its place and changed its state.
			expect(steps(view)[0]!.dataset).toMatchObject({ status: "error", optional: "" });
			expect(spoken(steps(view)[0]!)).toBe("Cart, optional, needs a fix");

			// A press goes by the step, and not by the place it was drawn in.
			await userEvent.click(control(view, 0));
			await expect.poll(() => bound(view)).toBe("cart");
			await userEvent.click(control(view, 2));
			await expect.poll(() => bound(view)).toBe("address");
			await settle();
			expect(marked()).toEqual(onAddress);

			await userEvent.click(toggle);
			await expect.poll(() => steps(view).length).toBe(3);
			await settle();
			expect(marked()).toEqual(onAddress);
			expect(steps(view)[0]!.dataset.status).toBe("done");
			expect("optional" in steps(view)[0]!.dataset).toBe(false);
		},
	);

	it(
		"stepper/goes-back: a click, a tap, Enter and Space each go to a reached step",
		interactive,
		async () => {
			for (const [how, press] of Object.entries(presses)) {
				const view = await mountScenario(StepperCase, "place");
				await press(control(view, 0));
				await expect.poll(() => bound(view), { message: how }).toBe("cart");
				expect(current(view), how).toEqual([0]);
				// A step that failed is reached too.
				await press(control(view, 1));
				await expect.poll(() => bound(view), { message: how }).toBe("address");
				await view.unmount();
			}
		},
	);

	it(
		"stepper/goes-back: a press on a link leaves the value alone, for the new page to say",
		interactive,
		async () => {
			const view = await mountScenario(StepperCase, "links");
			// The harness fails a test that leaves the page, so this stops the link once it's past the Stepper.
			const followed: Array<string> = [];
			root(view).addEventListener("click", (event) => {
				if (!event.defaultPrevented) {
					followed.push((event.target as Element).closest("a")!.hash);
				}
				event.preventDefault();
			});
			await userEvent.click(control(view, 0));
			await expect.poll(() => followed).toEqual(["#cart"]);
			await settle();
			expect(current(view)).toEqual([1]);
		},
	);

	it(
		"stepper/not-ahead: a step nobody has reached is text with no tab stop, and a press does nothing",
		interactive,
		async () => {
			const view = await mountScenario(StepperCase, "place");
			expect(steps(view).map((_, index) => control(view, index).localName)).toEqual([
				"button",
				"button",
				"button",
				"span",
				"span",
			]);
			for (const index of [3, 4]) {
				expect(control(view, index).tabIndex).toBe(-1);
				for (const press of [presses["a click"], presses["a tap"]]) {
					await press(control(view, index));
				}
			}
			await settle();
			expect(bound(view)).toBe("delivery");
			// Tab goes past them, to the page's own button.
			control(view, 2).focus();
			await userEvent.tab();
			expect(document.activeElement).toBe(view.container.querySelector("#next"));
			await view.unmount();
			// `reachable` closes a step that's done, too.
			const locked = await mountScenario(StepperCase, "both");
			expect(control(locked, 0).localName).toBe("span");
		},
	);

	it(
		"stepper/acts-on-release: nothing changes until the press is released on the step",
		interactive,
		async () => {
			const view = await mountScenario(StepperCase, "place");
			const cart = control(view, 0);
			cart.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
			cart.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
			await settle();
			expect(bound(view)).toBe("delivery");
			// Let go somewhere else, and there's no click.
			document.body.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
			await settle();
			expect(bound(view)).toBe("delivery");
			await userEvent.click(cart);
			await expect.poll(() => bound(view)).toBe("cart");
		},
	);

	it(
		"stepper/keeps-focus: a pressed step keeps focus, with new step objects too",
		interactive,
		async () => {
			for (const [scenario, value] of [
				["place", "cart"],
				["fresh", "one"],
			] as const) {
				const view = await mountScenario(StepperCase, scenario);
				control(view, 0).focus();
				await userEvent.keyboard("{Enter}");
				await expect.poll(() => bound(view)).toBe(value);
				await settle();
				expect(document.activeElement, scenario).toBe(control(view, 0));
				await view.unmount();
			}
		},
	);

	it(
		"stepper/controllable: it follows the page, and keeps its own place with nothing bound",
		interactive,
		async () => {
			const view = await mountScenario(StepperCase, "place");
			await userEvent.click(view.container.querySelector("#next")!);
			await expect.poll(() => current(view)).toEqual([3]);
			expect(part(root(view), "name").textContent).toBe("Gift note");
			await view.unmount();
			const unbound = await mountScenario(StepperCase, "unbound");
			expect(current(unbound)).toEqual([0]);
			await userEvent.click(control(unbound, 1));
			await expect.poll(() => current(unbound)).toEqual([1]);
		},
	);

	it("stepper/app-decides: a move changes no step's status", interactive, async () => {
		const view = await mountScenario(StepperCase, "place");
		const statuses = () => steps(view).map((step) => step.dataset.status);
		const before = ["done", "error", "todo", "todo", "todo"];
		expect(statuses()).toEqual(before);
		await userEvent.click(view.container.querySelector("#next")!);
		await expect.poll(() => current(view)).toEqual([3]);
		expect(statuses()).toEqual(before);
	});

	it("stepper/error-step: a failed step says so in every layout, and people can go to it", async () => {
		const view = await mountScenario(StepperCase, "place");
		setWidth(view, WIDE - 40);
		const failed = steps(view)[1]!;
		expect(shows(part(failed, "note"))).toBe(true);
		expect(part(failed, "note").textContent).toBe("needs a fix");
		expect(control(view, 1).localName).toBe("button");
		setWidth(view, 280);
		expect(shows(part(failed, "note"))).toBe(false);
		expect(shows(part(trigger(view), "problem"))).toBe(true);
		expect(part(trigger(view), "problem").textContent.trim()).toBe("Address, needs a fix");
	});

	it("stepper/state-look: the five states differ by more than color, wide, closed and open", async () => {
		for (const [width, open] of [
			[WIDE, false],
			[NARROW, false],
			[NARROW, true],
		] as const) {
			await page.viewport(width, 800);
			const view = await mountScenario(StepperCase, "place");
			setWidth(view, width - 40);
			details(view).open = open;
			expect(seen(view)).toHaveLength(width === NARROW && !open ? 0 : 7);
			const looks = steps(view).map((step) => look(step));
			expect(new Set(looks).size, `${width} ${open} ${looks.join(" / ")}`).toBe(5);
			await view.unmount();
		}
	});

	it(
		"stepper/state-look: an optional step keeps its dashes while it's current",
		interactive,
		async () => {
			const view = await mountScenario(StepperCase, "place");
			await userEvent.click(view.container.querySelector("#next")!);
			await expect.poll(() => current(view)).toEqual([3]);
			const mark = getComputedStyle(part(steps(view)[3]!, "marker"));
			expect(mark.borderTopStyle).toBe("dashed");
			expect(mark.borderTopWidth).toBe("3px");
		},
	);

	it("stepper/fits-screen: eight long names fit 320px, both ways, closed and open", async () => {
		await page.viewport(NARROW, 800);
		for (const dir of ["ltr", "rtl"]) {
			document.documentElement.dir = dir;
			for (const size of ["sm", "md", "lg"] as const) {
				const view = await mount(StepperCase, { props: { scenario: "long", size } });
				for (const open of [false, true]) {
					details(view).open = open;
					expect(
						document.documentElement.scrollWidth,
						`${dir} ${size} ${open}`,
					).toBeLessThanOrEqual(NARROW);
				}
				await view.unmount();
			}
		}
	});

	it("stepper/whole-names: no name is cut off, and the current step's always shows", async () => {
		await page.viewport(NARROW, 800);
		const view = await mountScenario(StepperCase, "long");
		expect(shows(trigger(view))).toBe(true);
		const name = part(trigger(view), "name");
		expect(name.textContent).toBe("Donaudampfschifffahrtsgesellschaft");
		expect(trigger(view).scrollWidth).toBeLessThanOrEqual(trigger(view).clientWidth);
		await page.viewport(WIDE, 800);
		for (const width of [WIDE - 40, 656, 280]) {
			setWidth(view, width);
			details(view).open = true;
			for (const label of named(view)) {
				expect(shows(label), `${label.textContent} at ${width}`).toBe(true);
				expect(label.scrollWidth, `${label.textContent} at ${width}`).toBeLessThanOrEqual(
					label.clientWidth + 1,
				);
			}
		}
	});

	// Not marked interactive, so it runs on Astro too, which has no script in the page.
	it("stepper/nothing-hidden: a click or Enter on the line shows every name and note, with no script", async () => {
		await page.viewport(NARROW, 800);
		for (const [dir, press] of [
			["ltr", presses["a click"]],
			["rtl", presses.Enter],
		] as const) {
			document.documentElement.dir = dir;
			for (const scenario of ["place", "long"]) {
				const view = await mountScenario(StepperCase, scenario);
				expect(details(view).open).toBe(false);
				expect(seen(view)).toEqual([]);
				await press(trigger(view));
				await expect.poll(() => details(view).open).toBe(true);
				expect(seen(view)).toEqual(named(view).map((el) => el.textContent));
				await expect.element(view.locator).toHaveNoAxeViolations();
				await view.unmount();
			}
		}
	});

	it(
		"stepper/nothing-hidden: it stays open when people go to a step from it",
		interactive,
		async () => {
			await page.viewport(NARROW, 800);
			const view = await mountScenario(StepperCase, "place");
			await userEvent.click(trigger(view));
			await userEvent.click(control(view, 0));
			await expect.poll(() => bound(view)).toBe("cart");
			expect(details(view).open).toBe(true);
			expect(part(trigger(view), "name").textContent).toBe("Cart");
		},
	);

	it("stepper/own-width: it goes compact by its own width, and a vertical one never does", async () => {
		const view = await mountScenario(StepperCase, "place");
		setWidth(view, 641);
		expect(shows(trigger(view))).toBe(false);
		setWidth(view, 639);
		expect(shows(trigger(view))).toBe(true);
		// With no width from its parent, it has one of its own, and not none.
		root(view).style.width = "";
		view.container.style.width = "fit-content";
		expect(root(view).offsetWidth).toBe(288);
		view.container.style.width = "";
		await view.unmount();
		const vertical = await mountScenario(StepperCase, "words");
		setWidth(vertical, 200);
		expect(shows(trigger(vertical))).toBe(false);
		expect(seen(vertical)).toHaveLength(4);
	});

	it("stepper/target-size: each step people can press, and the line, are at least 24 × 24px", async () => {
		for (const size of ["sm", "md", "lg"] as const) {
			const view = await mount(StepperCase, { props: { scenario: "place", size } });
			for (const [width, open] of [
				[900, false],
				[280, false],
				[280, true],
			] as const) {
				setWidth(view, width);
				details(view).open = open;
				const targets = [...root(view).querySelectorAll("button"), trigger(view)].filter(
					(target) => target.getClientRects().length > 0,
				);
				expect(targets).toHaveLength(width === 900 ? 3 : 4);
				for (const target of targets) {
					const box = target.getBoundingClientRect();
					expect(box.width, `${size} ${width} ${open}`).toBeGreaterThanOrEqual(24);
					expect(box.height, `${size} ${width} ${open}`).toBeGreaterThanOrEqual(24);
				}
			}
			await view.unmount();
		}
	});

	it("stepper/focus-visible: the ring goes around the mark, and around the line", async () => {
		const view = await mountScenario(StepperCase, "place");
		for (const width of [900, 280]) {
			setWidth(view, width);
			control(view, 0).focus();
			await userEvent.keyboard("{Shift}");
			const ring = getComputedStyle(part(control(view, 0), "marker"));
			expect([ring.outlineStyle, ring.outlineWidth]).toEqual(["solid", "2px"]);
			expect(getComputedStyle(part(control(view, 0), "label")).textDecorationLine).toBe(
				"underline",
			);
			expect(getComputedStyle(part(control(view, 1), "marker")).outlineStyle).toBe("none");
		}
		trigger(view).focus();
		const line = getComputedStyle(trigger(view));
		expect([line.outlineStyle, line.outlineWidth]).toEqual(["solid", "2px"]);
	});

	it("stepper/forced-colors: the marks, the lines and the ring take system colors", () => {
		const rules = forced().map((rule) => rule.toLowerCase());
		expect(
			rules.some(
				(rule) => rule.includes('"marker"') && rule.includes("border-color: currentcolor"),
			),
		).toBe(true);
		expect(rules.filter((rule) => rule.includes("outline-color: highlight"))).toHaveLength(2);
	});

	it("stepper/resizable: 200% text and wider spacing clip nothing", async () => {
		const view = await mountScenario(StepperCase, "long");
		document.documentElement.style.fontSize = "200%";
		const spacing = document.createElement("style");
		spacing.textContent =
			".stepper * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }";
		document.head.append(spacing);
		try {
			for (const width of [1400, 280]) {
				setWidth(view, width);
				details(view).open = true;
				for (const label of named(view)) {
					expect(shows(label), `${label.textContent} at ${width}`).toBe(true);
					expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1);
				}
				const mark = part(steps(view)[7]!, "marker");
				expect(mark.scrollWidth).toBeLessThanOrEqual(mark.clientWidth);
			}
		} finally {
			spacing.remove();
			document.documentElement.style.fontSize = "";
		}
	});

	it("stepper/follows-direction: the steps run from right to left on a right-to-left page", async () => {
		const places = (view: Page) =>
			steps(view).map((step) => part(step, "marker").getBoundingClientRect().left);
		for (const [dir, sign] of [
			["ltr", 1],
			["rtl", -1],
		] as const) {
			document.documentElement.dir = dir;
			const view = await mountScenario(StepperCase, "place");
			for (const width of [900, 280]) {
				setWidth(view, width);
				const lefts = places(view);
				expect(lefts, `${dir} ${width}`).toEqual([...lefts].sort((a, b) => sign * (a - b)));
			}
			await view.unmount();
		}
	});

	it("stepper/named-list: the steps are an <ol> with a name, which Safari keeps as a list", async () => {
		const view = await mountScenario(StepperCase, "place");
		expect(list(view).localName).toBe("ol");
		expect(list(view).getAttribute("role")).toBe("list");
		await expect.element(view.getByRole("list", { name: "Checkout", exact: true })).toBeVisible();
		await view.unmount();
		const plain = await mountScenario(StepperCase, "links");
		await expect.element(plain.getByRole("list", { name: "Steps", exact: true })).toBeVisible();
		await plain.unmount();
		const heading = await mountScenario(StepperCase, "words");
		await expect.element(heading.getByRole("list", { name: "Bestellung" })).toBeVisible();
		expect(list(heading).hasAttribute("aria-label")).toBe(false);
	});

	it("stepper/reading-order: the steps are in the page in their own order", async () => {
		const view = await mountScenario(StepperCase, "place");
		expect(steps(view).map((step) => part(step, "number").textContent)).toEqual([
			"1",
			"2",
			"3",
			"4",
			"5",
		]);
		expect(steps(view).map((step) => part(step, "label").textContent)).toEqual([
			"Cart",
			"Address",
			"Delivery",
			"Gift note",
			"Payment",
		]);
	});

	it("stepper/no-tab-roles and stepper/no-announcement: no tab roles, and no live region", async () => {
		const view = await mountScenario(StepperCase, "place");
		expect(
			root(view).querySelectorAll(
				'[role="tablist"], [role="tab"], [role="tabpanel"], [aria-live], [role="status"], [role="alert"]',
			),
		).toHaveLength(0);
	});

	it("stepper/role-and-name: a step is a native link or button, named by its number, name and state", async () => {
		const view = await mountScenario(StepperCase, "place");
		// Chrome puts a space before the comma, since the hidden words sit outside the line of text.
		await expect.element(view.getByRole("button", { name: /^1 Cart ?, done$/ })).toBeVisible();
		await expect
			.element(view.getByRole("button", { name: /^2 Address ?, needs a fix$/ }))
			.toBeVisible();
		await expect
			.element(view.getByRole("button", { name: /^3 Delivery ?, current step$/ }))
			.toBeVisible();
		for (const button of root(view).querySelectorAll("button")) {
			expect(button.type).toBe("button");
		}
		await view.unmount();
		const links = await mountScenario(StepperCase, "links");
		await expect.element(links.getByRole("link", { name: /^1 Cart ?, done$/ })).toBeVisible();
	});

	it("stepper/before-script: a reached step with an address is a real link, and the others are text", async () => {
		const view = await mountScenario(StepperCase, "links");
		expect([...root(view).querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual([
			"#cart",
		]);
		expect(heard(view)).toEqual(["Cart, done", "Address, current step", "Payment, not done yet"]);
	});

	it("stepper/root-element: classes and attributes land on the root", async () => {
		const view = await mountScenario(StepperCase, "attributes");
		expect(root(view).id).toBe("mine");
		expect(root(view).classList.contains("page")).toBe(true);
		expect(root(view).title).toBe("Your order");
	});

	it(
		"stepper/root-element: listeners land on the root, so a router can take a link's click",
		interactive,
		async () => {
			const view = await mountScenario(StepperCase, "attributes");
			root(view).dispatchEvent(new AnimationEvent("animationend", { bubbles: true }));
			await expect.poll(() => view.emitted("rootEnd")).toHaveLength(1);
			const routed: Array<string | null> = [];
			root(view).addEventListener("click", (event) => {
				event.preventDefault();
				routed.push((event.target as Element).closest("a")!.getAttribute("href"));
			});
			const before = location.hash;
			await userEvent.click(control(view, 0));
			await settle();
			expect(routed).toEqual(["#cart"]);
			expect(location.hash).toBe(before);
		},
	);

	it("stepper/data-attributes: parts, states and options are data-*", async () => {
		const view = await mountScenario(StepperCase, "place");
		expect(root(view).dataset).toMatchObject({
			orientation: "horizontal",
			size: "md",
			color: "primary",
		});
		expect(steps(view).map((step) => step.dataset.status)).toEqual([
			"done",
			"error",
			"todo",
			"todo",
			"todo",
		]);
		expect(steps(view).map((step) => "optional" in step.dataset)).toEqual([
			false,
			false,
			false,
			true,
			false,
		]);
		await view.unmount();
		const words = await mountScenario(StepperCase, "words");
		expect(root(words).dataset).toMatchObject({
			orientation: "vertical",
			size: "lg",
			color: "neutral",
		});
	});

	it("stepper/deterministic-dom: the same props give the same markup, with no generated ids", async () => {
		const markup = [];
		for (let time = 0; time < 2; time++) {
			const view = await mountScenario(StepperCase, "place");
			expect(root(view).querySelectorAll("[id]")).toHaveLength(0);
			markup.push(steps(view).map((step) => step.textContent));
			await view.unmount();
		}
		expect(markup[1]).toEqual(markup[0]);
	});

	it(
		"stepper/dev-warnings: warns once about each mistake, and about nothing else",
		interactive,
		async () => {
			allowConsole(/^\[IStepper\] /, "each scenario makes a mistake the Stepper warns about");
			const said = async (
				scenario: "none" | "place" | "repeated" | "single" | "unbound" | "unknown",
			) => {
				const from = capturedConsole().length;
				const view = await mount(StepperCase, { props: { scenario } });
				await settle();
				await view.unmount();
				return capturedConsole()
					.slice(from)
					.map(({ message }) => message.trim());
			};
			expect(await said("place")).toEqual([]);
			expect(await said("unbound")).toEqual([]);
			expect(await said("unknown")).toEqual([
				'[IStepper] has no step with the value "nowhere", so it shows the first one as current.',
			]);
			expect(await said("repeated")).toEqual([
				'[IStepper] has two steps with the value "cart": give each its own.',
			]);
			const few = "[IStepper] has fewer than two steps: a task this short needs none.";
			expect(await said("single")).toEqual([few]);
			expect(await said("none")).toEqual([few]);
		},
	);
});
