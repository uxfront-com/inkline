import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount as mountCase,
	mountScenario,
} from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";

import { readNumber } from "../../../src/components/number-input/parse.ts";
import NumberInputCase from "./NumberInputCase.uf.tsx";
import type { NumberInputCaseProps } from "./NumberInputCase.uf.tsx";

interface Protocol {
	send(method: "Input.dispatchMouseEvent", params: Record<string, number | string>): Promise<void>;
	send(
		method: "Input.dispatchTouchEvent",
		params: { type: string; touchPoints: Array<{ x: number; y: number }> },
	): Promise<void>;
}

const interactive = { requires: ["interactivity"] } as const;

// Presses need the buttons where the recipes put them, and the test page loads no styles. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await page.viewport(1280, 900);
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());
const announcers = () => document.querySelectorAll("[data-inkline-announcer]");
afterEach(() => announcers().forEach((region) => region.replaceChildren()));

/** How long a hold takes to start repeating, and longer than anything here waits. */
const HELD = 500;
const LONG = 700;

/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function mount(props: NumberInputCaseProps = {}) {
	const view = await mountCase(NumberInputCase, { props });
	// Or the test page would load again.
	form().addEventListener("submit", (event) => event.preventDefault());
	await frames();
	return view;
}

const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
	document.querySelector<T>(selector)!;
const field = () => find<HTMLInputElement>("#amount");
const form = () => find<HTMLFormElement>("#form");
const line = () => find("#amount-message");
const message = () => line().textContent.trim();
const root = () => line().parentElement!;
const part = (name: string) => find<HTMLButtonElement>(`[data-slot="${name}"]`);
const more = () => part("increase");
const less = () => part("decrease");
/** The number the page holds, with its type, like `number:5`, or `null`. */
const value = () => find("#value").textContent.trim();
/** Each `commit` the page heard, in order. */
const commits = () => find("#commits").textContent.trim();
const sent = () => new FormData(form()).get("amount");
const isMarked = () => field().getAttribute("aria-invalid") === "true";
const said = () => [...announcers()].map((region) => region.textContent).join("");

/** Presses an element, a button at its limit too, which Playwright waits on otherwise. */
async function click(element: HTMLElement) {
	await userEvent.click(element, { force: true });
	await frames();
}
const app = (id: string) => click(find(`#${id}`));

async function keys(text: string) {
	await userEvent.keyboard(text);
	await frames();
}
/** Selects what's there and types over it, with real keys, and stays in the field. */
async function type(text: string) {
	field().focus();
	field().select();
	await keys(text || "{Backspace}");
}
/** Types a number in place of the one there, and leaves. */
async function enter(text: string) {
	await type(text);
	await keys("{Tab}");
}
/** Digits no keyboard here has, all at once, and leaves. */
async function paste(text: string) {
	field().focus();
	await userEvent.fill(field(), text);
	await keys("{Tab}");
}
async function focusAnd(text: string) {
	field().focus();
	await keys(text);
}

const pointer = (type: string, id = 7) =>
	new PointerEvent(type, { bubbles: type !== "pointerleave", button: 0, pointerId: id });
const press = (button: HTMLElement) => button.dispatchEvent(pointer("pointerdown"));
const leave = (button: HTMLElement) => button.dispatchEvent(pointer("pointerleave"));
const lift = (target: EventTarget, id = 7) => target.dispatchEvent(pointer("pointerup", id));

/** Where `element` is for Chrome's own protocol, which counts from the page around the test's frame. */
function placeOf(element: HTMLElement) {
	const box = element.getBoundingClientRect();
	const frame = window.frameElement?.getBoundingClientRect();
	return {
		x: box.x + box.width / 4 + (frame?.x ?? 0),
		y: box.y + box.height / 2 + (frame?.y ?? 0),
	};
}

/** The server's number field as a script finds it, with what people typed while it loaded. */
async function mountOver(early: string, props: NumberInputCaseProps = {}) {
	const served = Object.assign(document.createElement("input"), { type: "number", id: "amount" });
	served.dataset.slot = "control";
	served.value = early;
	document.body.prepend(served);
	// Headless, since a label would point at the first of two fields with one id.
	const view = await mountCase(NumberInputCase, { props: { scenario: "headless", ...props } });
	served.remove();
	await frames();
	return view;
}

describeTargets("number-input/number-input", () => {
	for (const scenario of [
		"empty",
		"price",
		"headless",
		"field",
		"custom",
		"german",
		"persian",
		"readonly",
		"disabled",
		"past",
	] as const) {
		it(
			`number-input/deterministic-dom: renders ${scenario} the same on every target that runs in the page`,
			interactive,
			async () => {
				const view = await mountScenario(NumberInputCase, scenario);
				await frames();
				await view.expectParity(scenario);
				await expect(view.container).toHaveNoAxeViolations();
			},
		);
	}

	// Typing.

	for (const [locale, text] of [
		["en-US", "1,234.5"],
		["de-DE", "1.234,5"],
	] as const) {
		it(
			`number-input/typing-works number-input/locale-format: in ${locale}, takes ${text} typed and pasted`,
			interactive,
			async () => {
				await mount({ locale, step: 0.1 });
				for (const way of [enter, paste]) {
					await way(text);
					expect([field().value, value(), sent()]).toEqual([text, "number:1234.5", "1234.5"]);
					expect(message()).toBe("");
					await way("");
					expect([value(), sent()]).toEqual(["null", ""]);
				}
			},
		);
	}

	it(
		"number-input/locale-format: shows the groups and decimals it's asked for",
		interactive,
		async () => {
			await mount({ min: 0, step: 0.01, decimals: 2 });
			await enter("1234.5");
			expect([field().value, sent()]).toEqual(["1,234.50", "1234.5"]);
		},
	);

	it("number-input/locale-format: writes a year with no groups", interactive, async () => {
		await mount({ start: 2026, grouping: false });
		expect(field().value).toBe("2026");
	});

	for (const [locale, text, number] of [
		["en-US", "1234.5", 1234.5],
		["en-US", "$1,234.50", 1234.5],
		["en-US", "1.234,5", 1234.5],
		["en-US", "45%", 45],
		["en-US", "−5", -5],
		["en-US", "１２．５", 12.5],
		["ja-JP", "１，２３４．５", 1234.5],
		// Between the marks that set its direction, as it can be on a page in Arabic or Hebrew.
		["en-US", "\u2066-5\u2069", -5],
		["de-DE", "1.234,50 €", 1234.5],
		["fr-FR", "1 234,5", 1234.5],
		["fa-IR", "۱٬۲۳۴٫۵", 1234.5],
		["fa-IR", "1234.5", 1234.5],
	] as const) {
		it(
			`number-input/forgiving-formats: in ${locale}, reads ${text} as ${number}`,
			interactive,
			async () => {
				await mount({ locale, step: 0.1 });
				await paste(text);
				expect([value(), sent()]).toEqual([`number:${number}`, String(number)]);
				expect(isMarked()).toBe(false);
			},
		);
	}

	for (const text of ["two", "12 kg", "1e3", "1.2.3", "1,23,4", "1$2", "-"]) {
		it(
			`number-input/never-guesses: ${text} is an error, and its text stays`,
			interactive,
			async () => {
				await mount({ start: 5 });
				await paste(text);
				expect([field().value, value(), sent()]).toEqual([text, "null", ""]);
				expect(message()).toBe("Enter a number, like 1");
			},
		);
	}

	it(
		"number-input/never-guesses: more than 15 digits is an error of its own, however many there are",
		interactive,
		async () => {
			await mount();
			for (const text of ["12345678901234567", "9".repeat(20_000)]) {
				await paste(text);
				expect([field().value, value(), message()]).toEqual([
					text,
					"null",
					"Enter at most 15 digits",
				]);
			}
			await focusAnd("{ArrowUp}");
			expect(message()).toBe("Enter at most 15 digits");
		},
	);

	// Backtracking over the zeros would take seconds.
	it("number-input/never-guesses: a huge paste doesn't hang the page", interactive, () => {
		const start = performance.now();
		expect(readNumber(`1${"0".repeat(300_000)}`, "en-US")).toEqual({ problem: "long" });
		expect(performance.now() - start).toBeLessThan(1000);
	});

	it("number-input/leaves-text-alone: changes nothing while people type", interactive, async () => {
		await mount({ max: 100 });
		for (const text of ["01", "1,2", "1.", "500", "abc"]) {
			await type(text);
			expect(field().value).toBe(text);
		}
	});

	it(
		"number-input/leaves-text-alone: what the page sets waits until people are done",
		interactive,
		async () => {
			await mount({ cap: 10 });
			await type("200");
			expect([field().value, value()]).toEqual(["200", "number:10"]);
			await keys("0");
			expect(field().value).toBe("2000");
			await keys("{Tab}");
			expect([field().value, value(), sent()]).toEqual(["10", "number:10", "10"]);
		},
	);

	it(
		"number-input/leaves-text-alone: keys do nothing while people compose text",
		interactive,
		async () => {
			await mount({ max: 8 });
			await type("12");
			for (const key of ["Enter", "ArrowDown"]) {
				field().dispatchEvent(
					new KeyboardEvent("keydown", { key, isComposing: true, bubbles: true, cancelable: true }),
				);
				await frames();
				expect([field().value, message()]).toEqual(["12", ""]);
			}
		},
	);

	for (const [props, keypad] of [
		[{ min: 0 }, "numeric"],
		[{ min: 0, step: 0.01 }, "decimal"],
		[{}, null],
		[{ min: -5 }, null],
	] as const) {
		it(
			`number-input/fitting-keypad: ${JSON.stringify(props)} gets ${keypad ?? "the full keyboard"}`,
			interactive,
			async () => {
				await mount(props);
				expect(field().getAttribute("inputmode")).toBe(keypad);
			},
		);
	}

	it(
		"number-input/fitting-keypad: decimals alone get the decimal keypad",
		interactive,
		async () => {
			allowConsole(/\[INumberInput\] shows 2 decimals/, "Whole steps never need them.");
			await mount({ min: 0, decimals: 2 });
			expect(field().getAttribute("inputmode")).toBe("decimal");
		},
	);

	// Limits and errors.

	for (const [props, text, error] of [
		[{ min: 1, max: 8 }, "12", "Enter 8 or less"],
		[{ min: 1, max: 8 }, "0", "Enter 1 or more"],
		[{ min: 1, max: 8 }, "1.5", "Enter a whole number"],
		[{ step: 0.5 }, "1.2", "Enter 1 or 1.5"],
		[{ min: 1, max: 8, step: 5 }, "8", "Enter 6 or less"],
		[{ min: 1, max: 8, step: 5 }, "3", "Enter 1 or 6"],
		[{ min: 20 }, "two", "Enter a number, like 20"],
	] as const) {
		it(
			`number-input/never-clamps number-input/error-text: with ${JSON.stringify(props)}, ${text} says "${error}"`,
			interactive,
			async () => {
				await mount(props);
				await enter(text);
				expect([field().value, value(), sent(), message()]).toEqual([text, "null", "", error]);
			},
		);
	}

	it(
		"number-input/validate-late number-input/invalid-state: an error waits until people leave, and goes once it's right",
		interactive,
		async () => {
			await mount({ max: 8 });
			await type("12");
			expect([message(), isMarked()]).toEqual(["", false]);
			await keys("{Tab}");
			expect([message(), isMarked()]).toEqual(["Enter 8 or less", true]);
			await focusAnd("{End}3");
			expect([field().value, message()]).toEqual(["123", "Enter 8 or less"]);
			await type("3");
			expect([message(), field().hasAttribute("aria-invalid")]).toEqual(["", false]);
		},
	);

	it(
		"number-input/validate-late: Enter shows it, and so does sending the form",
		interactive,
		async () => {
			await mount({ max: 8 });
			await type("12{Enter}");
			expect(message()).toBe("Enter 8 or less");
			await type("3");
			await type("two");
			expect(message()).toBe("");
			form().requestSubmit();
			await frames();
			expect(message()).toBe("Enter a number, like 1");
		},
	);

	it("number-input/error-look: an error is in words, beside its color", interactive, async () => {
		await mount({ start: 12, max: 8 });
		expect(message()).toBe("Enter 8 or less");
		expect(getComputedStyle(line()).display).not.toBe("none");
		await type("3");
		expect(getComputedStyle(line()).display).toBe("none");
	});

	// Steps.

	it(
		"number-input/step-keys: Up and Down go one step, and Page Up and Page Down ten",
		interactive,
		async () => {
			await mount({ start: 15 });
			for (const [key, number] of [
				["{ArrowUp}", 16],
				["{PageUp}", 26],
				["{ArrowDown}", 25],
				["{PageDown}", 15],
			] as const) {
				await focusAnd(key);
				expect(value()).toBe(`number:${number}`);
			}
		},
	);

	it("number-input/step-keys: largeStep sets how far the Page keys go", interactive, async () => {
		await mount({ start: 15, largeStep: 25 });
		await focusAnd("{PageUp}");
		expect(value()).toBe("number:40");
	});

	it(
		"number-input/caret-keys: Home, End and a key with a modifier stay the browser's",
		interactive,
		async () => {
			await mount({ start: 15, min: 0, max: 100 });
			await focusAnd("{Home}");
			expect([value(), field().selectionStart]).toEqual(["number:15", 0]);
			await keys("{End}");
			expect([value(), field().selectionStart]).toEqual(["number:15", 2]);
			await keys("{Shift>}{ArrowUp}{/Shift}");
			expect(value()).toBe("number:15");
		},
	);

	for (const [start, key, props, after] of [
		[null, "{ArrowUp}", { min: 2 }, 2],
		[null, "{ArrowDown}", { min: 0 }, 0],
		[7, "{ArrowUp}", { step: 5 }, 10],
		[8, "{ArrowUp}", { min: 0, max: 12, step: 5 }, 10],
		[12, "{ArrowUp}", { max: 8 }, 12],
		[12, "{ArrowDown}", { max: 8 }, 8],
	] as const) {
		it(
			`number-input/steps-to-allowed: ${key} from ${start} with ${JSON.stringify(props)} is ${after}`,
			interactive,
			async () => {
				await mount({ start, ...props });
				await focusAnd(key);
				expect([value(), field().value]).toEqual([`number:${after}`, String(after)]);
			},
		);
	}

	it(
		"number-input/steps-to-allowed: a step keeps text that isn't a number",
		interactive,
		async () => {
			await mount();
			await type("abc");
			await keys("{ArrowUp}");
			expect([field().value, value(), message()]).toEqual([
				"abc",
				"null",
				"Enter a number, like 1",
			]);
		},
	);

	it("number-input/exact-steps: three steps of 0.1 make 0.3", interactive, async () => {
		await mount({ start: 0, step: 0.1 });
		await focusAnd("{ArrowUp}{ArrowUp}{ArrowUp}");
		expect([value(), field().value, sent()]).toEqual(["number:0.3", "0.3", "0.3"]);
	});

	it("number-input/exact-steps: counts the page's own 0.1 + 0.2 as 0.3", interactive, async () => {
		await mount({ start: 0.1 + 0.2, step: 0.1 });
		expect([field().value, message(), sent()]).toEqual(["0.3", "", "0.3"]);
	});

	for (const [min, step, typed, up, down] of [
		[35.5, 0.1, "35.6", 35.7, 35.5],
		[0.5, 0.01, "0.57", 0.58, 0.56],
		[-7, 0.01, "-6.99", -6.98, -7],
		[0.1, 0.3, "0.7", 1, 0.4],
	] as const) {
		it(
			`number-input/exact-steps: from ${min} in steps of ${step}, ${typed} is allowed and Up is ${up}`,
			interactive,
			async () => {
				await mount({ min, max: 42, step });
				await enter(typed);
				expect([value(), message(), sent()]).toEqual([`number:${typed}`, "", typed]);
				await focusAnd("{ArrowUp}");
				expect([value(), sent()]).toEqual([`number:${up}`, String(up)]);
				await keys("{ArrowDown}{ArrowDown}");
				expect(value()).toBe(`number:${down}`);
			},
		);
	}

	it(
		"number-input/ignores-wheel: a real wheel moves a native field, and never this one",
		interactive,
		async () => {
			await mount({ start: 5 });
			const native = Object.assign(document.createElement("input"), { type: "number", value: "5" });
			document.body.prepend(native);
			// React's root listens for the wheel, and that makes Chrome step a focused number field.
			const heard: Array<string> = [];
			const hear = (event: Event) => heard.push((event.target as HTMLElement).id || "native");
			document.body.addEventListener("wheel", hear, { passive: true });
			const devtools = cdp() as Protocol;
			const turn = async (input: HTMLElement) => {
				input.focus();
				const { x, y } = placeOf(input);
				for (let turns = 0; turns < 3; turns++) {
					await devtools.send("Input.dispatchMouseEvent", {
						type: "mouseWheel",
						x,
						y,
						deltaX: 0,
						deltaY: 40,
					});
					await frames();
				}
			};
			await turn(native);
			await turn(field());
			document.body.removeEventListener("wheel", hear);
			const moved = native.value;
			native.remove();
			expect(heard).toContain("amount");
			expect(moved).not.toBe("5");
			expect([value(), field().value, commits()]).toEqual(["number:5", "5", ""]);
		},
	);

	it(
		"number-input/says-steps: says the new number once stepping pauses, and never what people type",
		interactive,
		async () => {
			await mount({ start: 1 });
			await type("3");
			await wait(LONG);
			expect(said()).toBe("");
			await keys("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}");
			await expect.poll(said).toBe("−1");
		},
	);

	it("number-input/says-steps: typing right after a step calls it off", interactive, async () => {
		await mount({ start: 1 });
		await focusAnd("{ArrowUp}");
		await type("3");
		await wait(LONG);
		expect(said()).toBe("");
	});

	it("number-input/says-steps: says it again at a limit", interactive, async () => {
		await mount({ start: 3, max: 3 });
		await click(more());
		await expect.poll(said).toBe("3");
	});

	// The buttons.

	it(
		"number-input/button-names number-input/button-at-limit: they step, say what they do, and stop at a limit",
		interactive,
		async () => {
			await mount({ min: 0, max: 2 });
			expect(more().getAttribute("aria-label")).toBe("Increase Quantity");
			expect(less().getAttribute("aria-label")).toBe("Decrease Quantity");
			await click(more());
			expect([value(), less().getAttribute("aria-disabled")]).toEqual(["number:1", null]);
			await click(more());
			expect([more().getAttribute("aria-disabled"), more().disabled]).toEqual(["true", false]);
			await click(more());
			expect([value(), commits()]).toEqual(["number:2", "number:1 number:2"]);
			await click(less());
			expect(value()).toBe("number:1");
		},
	);

	it("number-input/button-names: they follow a label that changes", interactive, async () => {
		await mount({ lateLabel: "Menge" });
		await app("late");
		expect(more().getAttribute("aria-label")).toBe("Increase Menge");
	});

	it(
		"number-input/buttons-not-stops: they're native and out of the Tab order",
		interactive,
		async () => {
			await mount();
			for (const button of [less(), more()]) {
				expect([button.tagName, button.type, button.tabIndex]).toEqual(["BUTTON", "button", -1]);
			}
			field().focus();
			await keys("{Tab}");
			expect(document.activeElement).toBe(find("#send"));
		},
	);

	it("number-input/buttons-not-stops: steppers takes them away", interactive, async () => {
		await mount({ steppers: false });
		expect(root().querySelectorAll("button")).toHaveLength(0);
	});

	it("number-input/keeps-focus: a press leaves focus where it was", interactive, async () => {
		await mount();
		await click(more());
		expect(document.activeElement).not.toBe(field());
		expect(document.activeElement).not.toBe(more());
		field().focus();
		await click(more());
		expect(document.activeElement).toBe(field());
	});

	it(
		"number-input/acts-on-release: works with a click that has no press",
		interactive,
		async () => {
			await mount();
			more().click();
			await frames();
			expect(value()).toBe("number:1");
		},
	);

	it(
		"number-input/hold-repeats number-input/commits-once: repeats while it's held, stops once it's let go, and commits once",
		interactive,
		async () => {
			await mount({ start: 0 });
			press(more());
			expect(value()).toBe("number:0");
			await wait(HELD + 350);
			lift(more());
			more().click();
			await frames();
			const reached = value();
			expect(Number(reached.split(":")[1])).toBeGreaterThan(2);
			expect(commits()).toBe(reached);
			await wait(200);
			expect(value()).toBe(reached);
		},
	);

	it(
		"number-input/hold-repeats: stops at a limit, and once it's disabled",
		interactive,
		async () => {
			await mount({ start: 0, max: 2, lateMax: 1000, lateDisabled: true });
			press(more());
			await wait(HELD + 350);
			expect(value()).toBe("number:2");
			lift(more());
			await app("late");
			press(more());
			await wait(LONG);
			expect(value()).toBe("number:2");
		},
	);

	it("number-input/hold-repeats: stops once people leave the window", interactive, async () => {
		await mount({ start: 0 });
		press(more());
		await wait(HELD + 100);
		window.dispatchEvent(new Event("blur"));
		await frames();
		const reached = value();
		expect(reached).not.toBe("number:0");
		await wait(400);
		expect([value(), commits()]).toEqual([reached, reached]);
	});

	it("number-input/hold-repeats: a long press opens no menu", interactive, async () => {
		await mount({ start: 0 });
		const menu = () => new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
		expect(more().dispatchEvent(menu())).toBe(true);
		press(more());
		await wait(HELD + 100);
		expect(more().dispatchEvent(menu())).toBe(false);
		lift(more());
	});

	it(
		"number-input/acts-on-release: a scroll that starts on a button calls it off",
		interactive,
		async () => {
			await mount({ start: 0 });
			press(more());
			window.dispatchEvent(pointer("pointercancel"));
			await wait(LONG);
			expect([value(), commits()]).toEqual(["number:0", ""]);
		},
	);

	it(
		"number-input/acts-on-release: a press that left the button stays off until it's let go, however long",
		interactive,
		async () => {
			await mount({ start: 0 });
			press(more());
			leave(more());
			await wait(LONG);
			// Another finger lifts, and then people come back to the button and let go there.
			lift(window, 8);
			await wait(400);
			lift(more());
			more().click();
			await frames();
			expect([value(), commits()]).toEqual(["number:0", ""]);
			await wait(400);
			await click(more());
			expect(value()).toBe("number:1");
		},
	);

	// A touch belongs to what it started on, so the button would never hear that it left.
	it(
		"number-input/acts-on-release: a real finger that leaves the button calls it off",
		interactive,
		async () => {
			await mount({ start: 0 });
			// Or the browser would take the move for a scroll, which calls it off too.
			document.documentElement.style.touchAction = "none";
			more().style.touchAction = "none";
			const devtools = cdp() as Protocol;
			const { x, y } = placeOf(more());
			const heard: Array<string> = [];
			const hear = (event: Event) => heard.push(event.type);
			window.addEventListener("pointerdown", hear);
			window.addEventListener("pointercancel", hear);
			await devtools.send("Input.dispatchTouchEvent", {
				type: "touchStart",
				touchPoints: [{ x, y }],
			});
			await devtools.send("Input.dispatchTouchEvent", {
				type: "touchMove",
				touchPoints: [{ x, y: y + 150 }],
			});
			await wait(LONG);
			await devtools.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
			window.removeEventListener("pointerdown", hear);
			window.removeEventListener("pointercancel", hear);
			document.documentElement.style.touchAction = "";
			expect(heard).toEqual(["pointerdown"]);
			expect([value(), commits()]).toEqual(["number:0", ""]);
		},
	);

	it("number-input/one-field: a press on the unit goes to the input", interactive, async () => {
		await mount({ unit: "kg" });
		await click(part("trailing"));
		expect(document.activeElement).toBe(field());
	});

	// The value.

	it("number-input/empty-not-zero: empty is empty, on Astro too", async () => {
		await mount();
		expect([field().value, sent()]).toEqual(["", ""]);
	});

	it("number-input/empty-not-zero: zero is zero, on Astro too", async () => {
		await mount({ start: 0 });
		expect([field().value, sent()]).toEqual(["0", "0"]);
	});

	it("number-input/empty-not-zero: typing 0 is the number 0", interactive, async () => {
		await mount();
		await enter("0");
		expect([value(), sent(), field().value]).toEqual(["number:0", "0", "0"]);
	});

	it(
		"number-input/empty-not-zero: clearing a field with a min leaves it empty, with no error",
		interactive,
		async () => {
			await mount({ min: 2 });
			expect([value(), sent(), field().value]).toEqual(["null", "", ""]);
			await enter("5");
			await enter("");
			expect([value(), sent(), field().value, message()]).toEqual(["null", "", "", ""]);
		},
	);

	it("number-input/controllable: works unbound", interactive, async () => {
		await mount({ scenario: "unbound" });
		await enter("5");
		await focusAnd("{ArrowUp}");
		expect([field().value, sent()]).toEqual(["6", "6"]);
	});

	it(
		"number-input/controllable: follows the page, and one past a limit stays, with its error",
		interactive,
		async () => {
			await mount({ start: 5, max: 8 });
			await app("preset");
			expect([field().value, value(), sent()]).toEqual(["42", "number:42", "42"]);
			expect([message(), commits()]).toEqual(["Enter 8 or less", ""]);
		},
	);

	it(
		"number-input/controllable: a limit that lets a typed number in makes it the value",
		interactive,
		async () => {
			await mount({ max: 8, lateMax: 20 });
			await enter("12");
			expect(value()).toBe("null");
			await app("late");
			expect([value(), message(), sent()]).toEqual(["number:12", "", "12"]);
		},
	);

	it("number-input/controllable: a number the page turns down goes back", interactive, async () => {
		await mount({ start: 5, refused: 6 });
		await focusAnd("{ArrowUp}");
		expect([field().value, value(), sent(), commits()]).toEqual(["5", "number:5", "5", ""]);
	});

	it("number-input/controllable: NaN is an empty field", interactive, async () => {
		await mount({ start: Number.NaN });
		expect([field().value, message(), sent()]).toEqual(["", "", ""]);
		allowConsole(/can't read its value/, "The case passes NaN on purpose.");
	});

	it(
		"number-input/commits-once: the value follows the typing, and commit waits until people are done",
		interactive,
		async () => {
			await mount();
			await type("12");
			expect([value(), commits()]).toEqual(["number:12", ""]);
			await keys("{Enter}");
			expect(commits()).toBe("number:12");
			await keys("{Tab}");
			expect(commits()).toBe("number:12");
		},
	);

	it("number-input/commits-once: once for a held key", interactive, async () => {
		await mount({ start: 0 });
		await focusAnd("{ArrowUp>5/}");
		expect([value(), commits()]).toEqual(["number:5", "number:5"]);
	});

	for (const [how, change] of [
		["typed", () => enter("200")],
		["sent with Enter", () => type("200{Enter}")],
	] as const) {
		it(
			`number-input/commits-once: commits the number the page holds, not the one ${how}`,
			interactive,
			async () => {
				await mount({ cap: 10 });
				await change();
				expect([value(), field().value, commits()]).toEqual(["number:10", "10", "number:10"]);
			},
		);
	}

	it(
		"number-input/commits-once: a step past the page's own limit commits that limit",
		interactive,
		async () => {
			await mount({ start: 5, cap: 10 });
			await focusAnd("{PageUp}");
			expect([value(), field().value, commits()]).toEqual(["number:10", "10", "number:10"]);
		},
	);

	it(
		"number-input/commits-once: not for a change that ends where it started",
		interactive,
		async () => {
			await mount({ start: 5 });
			await enter("6");
			await enter("6");
			expect(commits()).toBe("number:6");
		},
	);

	// An inline editor takes the field away as people press outside it, before they've left it.
	it(
		"number-input/commits-once: a page that takes the field away as people press outside it",
		interactive,
		async () => {
			for (const [cap, held] of [
				[undefined, "number:12"],
				[10, "number:10"],
			] as const) {
				const view = await mount({ scenario: "editor", start: 5, cap });
				await type("12");
				await app("outside");
				expect(document.querySelector("#amount")).toBeNull();
				expect([value(), commits()]).toEqual([held, held]);
				await view.unmount();
			}
		},
	);

	it(
		"number-input/commits-once: Escape in an inline editor commits nothing",
		interactive,
		async () => {
			await mount({ scenario: "editor", start: 5 });
			const close = (event: KeyboardEvent) => {
				if (event.key === "Escape") {
					find("#outside").dispatchEvent(pointer("pointerdown"));
				}
			};
			document.addEventListener("keydown", close);
			await type("12");
			await keys("{Escape}");
			document.removeEventListener("keydown", close);
			await frames();
			expect(document.querySelector("#amount")).toBeNull();
			expect(commits()).toBe("");
		},
	);

	it(
		"number-input/commits-once: text that comes in with no key after Escape commits",
		interactive,
		async () => {
			await mount({ scenario: "editor", start: 5 });
			await type("12");
			await keys("{Escape}");
			await userEvent.fill(field(), "7");
			await app("outside");
			expect([value(), commits()]).toEqual(["number:7", "number:7"]);
		},
	);

	// Forms.

	for (const locale of ["en-US", "de-DE", "fa-IR"]) {
		it(`number-input/submits-plain: sends 1234.5 in ${locale}`, interactive, async () => {
			await mount({ locale, start: 1234.5, step: 0.5 });
			expect(field().value).not.toBe("1234.5");
			expect(sent()).toBe("1234.5");
		});
	}

	it(
		"number-input/submits-plain: Enter right after the last digit sends the number",
		interactive,
		async () => {
			await mount();
			const got: Array<unknown> = [];
			form().addEventListener("submit", (event) => {
				event.preventDefault();
				got.push(sent());
			});
			await type("12{Enter}");
			expect(got).toEqual(["12"]);
		},
	);

	it("number-input/submits-plain: never sends an exponent", interactive, async () => {
		await mount({ start: 1e-7, step: 1e-7 });
		expect(sent()).toBe("0.0000001");
	});

	it("number-input/submits-plain: is there in the task it's typed in", interactive, async () => {
		await mount();
		field().focus();
		// Past a framework's own tracking of the property, as a real key is.
		Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field(), "77");
		field().dispatchEvent(new Event("input", { bubbles: true }));
		expect(sent()).toBe("77");
		await frames();
		expect(value()).toBe("number:77");
	});

	it("number-input/submits-plain: read-only sends, and disabled doesn't", interactive, async () => {
		await mount({ start: 5, readonly: true, lateReadonly: false, lateDisabled: true });
		await focusAnd("{ArrowUp}");
		expect([value(), root().querySelector("button"), sent()]).toEqual(["number:5", null, "5"]);
		await app("late");
		expect([sent(), more().disabled]).toEqual([null, true]);
	});

	it("number-input/submits-plain: sends with a form it isn't inside", interactive, async () => {
		await mount({ scenario: "outside" });
		await enter("5");
		expect(sent()).toBe("5");
	});

	it("number-input/form-reset: brings back the first number", interactive, async () => {
		await mount({ start: 5 });
		for (const text of ["9", "two"]) {
			await enter(text);
			form().reset();
			await wait(50);
			await frames();
			expect([field().value, value(), sent()]).toEqual(["5", "number:5", "5"]);
			expect([message(), field().validity.customError]).toEqual(["", false]);
		}
		const heard = commits();
		await focusAnd("{Tab}");
		expect(commits()).toBe(heard);
	});

	it(
		"number-input/form-reset: clears text that never was a number, and a stopped reset changes nothing",
		interactive,
		async () => {
			await mount();
			await enter("two");
			form().addEventListener("reset", (event) => event.preventDefault(), { once: true });
			form().reset();
			await wait(50);
			expect([field().value, message()]).toEqual(["two", "Enter a number, like 1"]);
			form().reset();
			await wait(50);
			await frames();
			expect([field().value, message(), sent()]).toEqual(["", "", ""]);
		},
	);

	it(
		"number-input/native-validity: an error is the input's own, on each key, and stops the form",
		interactive,
		async () => {
			await mount({ max: 8 });
			await type("12");
			expect(field().validationMessage).toBe("Enter 8 or less");
			expect(form().checkValidity()).toBe(false);
			await type("3");
			expect(form().checkValidity()).toBe(true);
		},
	);

	it("number-input/native-validity: an empty required field stops the form, on Astro too", async () => {
		await mount({ required: true });
		expect([field().validity.valueMissing, field().validity.customError]).toEqual([true, false]);
	});

	// Languages.

	it(
		"number-input/language: a new language and limit write the same number again",
		interactive,
		async () => {
			await mount({ start: 1234.5, step: 0.1, lateLocale: "de-DE", lateMax: 1000 });
			await app("late");
			expect([field().value, message()]).toEqual(["1.234,5", "Enter 1.000 or less"]);
			expect([line().lang, value(), sent()]).toEqual(["de-DE", "number:1234.5", "1234.5"]);
		},
	);

	it(
		"number-input/language: a new language writes refused text again too",
		interactive,
		async () => {
			await mount({ step: 0.1, max: 1000, lateLocale: "de-DE" });
			await enter("1,234.5");
			await app("late");
			expect([field().value, message()]).toEqual(["1.234,5", "Enter 1.000 or less"]);
		},
	);

	it("number-input/language: labels are the page's own words", interactive, async () => {
		await mount({ max: 8, labels: { tooHigh: "Höchstens {max}", increase: "{name} erhöhen" } });
		await enter("12");
		expect(message()).toBe("Höchstens 8");
		expect(more().getAttribute("aria-label")).toBe("Quantity erhöhen");
	});

	it("number-input/says-unit: the unit is hidden, so the label has to say it", async () => {
		await mount({ unit: "kg" });
		expect(part("trailing").getAttribute("aria-hidden")).toBe("true");
		expect(part("trailing").textContent.trim()).toBe("kg");
	});

	// The markup.

	it(
		"number-input/works-in-field number-input/named: a Field names it, describes it and marks it",
		interactive,
		async () => {
			await mount({ scenario: "field", min: 1, max: 8 });
			expect(field().getAttribute("aria-describedby")).toBe("amount-hint amount-message");
			expect(field().labels?.[0]?.textContent).toContain("Quantity");
			expect(less().getAttribute("aria-label")).toBe("Decrease Quantity");
			await enter("9");
			expect([message(), isMarked()]).toEqual(["Enter 8 or less", true]);
		},
	);

	it("number-input/works-in-field: the Field's own error marks it", async () => {
		await mount({ scenario: "field", error: "Choose an amount" });
		expect(isMarked()).toBe(true);
	});

	it("number-input/named: its label names it, on Astro too", async () => {
		await mount();
		expect(field().labels?.[0]?.textContent.trim()).toBe("Quantity");
	});

	it("number-input/described: the error comes after the page's own description", async () => {
		await mount({ describedby: "hint" });
		expect(field().getAttribute("aria-describedby")).toBe("hint amount-message");
	});

	it("number-input/not-live: the error isn't a live region", async () => {
		await mount();
		expect(line().matches("[role], [aria-live]")).toBe(false);
	});

	for (const size of ["xs", "sm", "md", "lg", "xl"] as const) {
		it(`number-input/one-field number-input/target-size: at ${size}, it's as tall as an Input, on Astro too`, async () => {
			await mount({ scenario: "beside", size });
			const height = (element: Element) => element.getBoundingClientRect().height;
			expect(height(part("field"))).toBeCloseTo(height(find("#beside").closest(".input")!), 1);
			for (const button of root().querySelectorAll("button")) {
				expect(button.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
				expect(height(button)).toBeCloseTo(height(part("field")), 1);
			}
		});
	}

	it("number-input/text-input: is a native text input with no role", interactive, async () => {
		await mount();
		expect([field().type, field().getAttribute("role")]).toEqual(["text", null]);
		expect(root().querySelector('[role="spinbutton"], [type="number"]')).toBeNull();
	});

	it(
		"number-input/deterministic-dom: typing and stepping never replace the input",
		interactive,
		async () => {
			await mount({ max: 8 });
			const input = field();
			await enter("12");
			await enter("3");
			await click(more());
			expect(field()).toBe(input);
		},
	);

	it(
		"number-input/data-attributes number-input/root-attributes: parts have data-slot, and attributes land on the root",
		interactive,
		async () => {
			await mount({ scenario: "custom" });
			expect(root().classList.contains("mine")).toBe(true);
			expect([root().title, root().dataset["testid"], root().dataset["size"]]).toEqual([
				"Hi",
				"root",
				"md",
			]);
			expect(field().hasAttribute("title")).toBe(false);
			expect(
				[...root().querySelectorAll("[data-slot]")].map(
					(el) => (el as HTMLElement).dataset["slot"],
				),
			).toEqual(["field", "decrease", "leading", "control", "increase", "message"]);
			expect(more().querySelector("i.more")).not.toBeNull();
			expect(more().getAttribute("aria-label")).toBe("One more Quantity");
		},
	);

	it("number-input/dev-warnings: says what can't work", interactive, async () => {
		allowConsole(/\[INumberInput\]/, "The case sets one up wrong on purpose.");
		await mount({ scenario: "wrong", min: 9, max: 1, step: 0, decimals: 2, start: Number.NaN });
		const text = JSON.stringify(capturedConsole().map((entry) => entry.message));
		for (const warning of [
			"has no name",
			"has a min, 9, after its max, 1",
			"can't step by 0",
			"shows 2 decimals",
			"can't read its value, NaN",
		]) {
			expect(text).toContain(warning);
		}
	});

	// Before the script.

	it("number-input/before-script: without it, on Astro, it's a native number field that sends its number", async () => {
		await mount({ start: 1234.5, step: 0.5, min: 0, max: 5000 });
		expect(["text", "number"]).toContain(field().type);
		if (field().type === "text") {
			return;
		}
		expect([field().type, field().name, field().min, field().max, field().step]).toEqual([
			"number",
			"amount",
			"0",
			"5000",
			"0.5",
		]);
		expect(root().querySelector("button")).toBeNull();
		await userEvent.fill(field(), "12.5");
		expect(sent()).toBe("12.5");
	});

	it(
		"number-input/keeps-early-number: a number typed before the script becomes the value, and commits",
		interactive,
		async () => {
			await mountOver("1234", { start: 3 });
			expect([field().value, value(), sent()]).toEqual(["1,234", "number:1234", "1234"]);
			expect(commits()).toBe("number:1234");
		},
	);

	it(
		"number-input/keeps-early-number: it goes by the same rules, and an untouched field says nothing",
		interactive,
		async () => {
			const view = await mountOver("12", { max: 8 });
			expect([field().value, value(), message()]).toEqual(["12", "null", "Enter 8 or less"]);
			await view.unmount();
			await mountOver("3", { start: 3 });
			expect([value(), commits(), message()]).toEqual(["number:3", "", ""]);
		},
	);

	it(
		"number-input/keeps-early-number: focus stays as the script starts, and leaving commits",
		interactive,
		async () => {
			// These tests don't hydrate, so people get to the field just before the script asks whether they're in it.
			const { matches } = Element.prototype;
			Object.assign(HTMLInputElement.prototype, {
				matches(this: HTMLInputElement, selector: string) {
					if (this.id === "amount" && this.type === "number" && selector === ":focus") {
						this.focus();
					}
					return matches.call(this, selector);
				},
			});
			try {
				await mountOver("1234", { start: 3 });
			} finally {
				// The one they inherit is back.
				Reflect.deleteProperty(HTMLInputElement.prototype, "matches");
			}
			expect(field().type).toBe("text");
			expect(document.activeElement).toBe(field());
			expect([field().selectionStart, field().value, commits()]).toEqual([5, "1,234", ""]);
			await keys("{Tab}");
			expect([value(), commits()]).toEqual(["number:1234", "number:1234"]);
		},
	);
});
