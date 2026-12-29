import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount as mountCase,
	mountScenario,
} from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import type { UnavailableTimes } from "../../../src/components/time-picker/types.ts";
import TimePickerCase from "./TimePickerCase.uf.tsx";
import type { TimePickerCaseProps } from "./TimePickerCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// Presses and focus need the parts where the recipes put them, and the test page loads no styles. Spec
// files share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await page.viewport(1280, 900);
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());
afterEach(async () => {
	document
		.querySelectorAll("[data-inkline-announcer]")
		.forEach((region) => region.replaceChildren());
	await page.viewport(1280, 900);
});

const MEETINGS: Array<UnavailableTimes> = [
	{ start: "10:00", end: "11:00", reason: "Team meeting" },
	{ start: "14:00" },
];
const EXAMPLE = "For example, 9:30 PM";
const NOT_A_TIME = "Enter a real time, like 9:30 PM";
/** A little longer than the pause before the count is read. */
const COUNT_WAIT = 1700;

/** Four frames, enough for a list on its way to open to have opened. */
const frames = async () => {
	for (let index = 0; index < 4; index++) {
		await new Promise((resolve) => requestAnimationFrame(resolve));
	}
};
const wait = (time: number) =>
	new Promise((resolve) => {
		setTimeout(resolve, time);
	});

async function mount(props: TimePickerCaseProps = {}) {
	const view = await mountCase(TimePickerCase, { props });
	await frames();
	return view;
}

const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
	document.querySelector<T>(selector)!;
const input = () => find<HTMLInputElement>("#time");
const form = () => find<HTMLFormElement>("#form");
const line = () => find("#time-message");
const message = () => line().textContent.trim();
const root = () => line().parentElement!;
const field = () => find('[data-slot="field"]:has(> #time)');
const button = () => find<HTMLButtonElement>('button[data-slot="arrow"]');
const list = () => find("#time-panel");
const isOpen = () => !!list()?.matches(":popover-open");
const options = () => [...list().querySelectorAll<HTMLElement>('[role="option"]')];
const listed = () => options().map((option) => option.dataset.time);
const option = (time: string) => list().querySelector<HTMLElement>(`[data-time="${time}"]`)!;
const highlighted = () =>
	document.getElementById(input().getAttribute("aria-activedescendant") ?? "")?.dataset.time;
const isMarked = () => input().getAttribute("aria-invalid") === "true";
const value = () => find("#value").textContent.trim();
/** Each change the page heard of, in order. */
const changes = () => find("#values").textContent.trim();
const sent = () => (new FormData(form()).getAll("time") as Array<string>).join(" ");

/** Presses an element, a taken time too, which Playwright waits on otherwise. */
async function click(element: HTMLElement) {
	await userEvent.click(element, { force: true });
	await frames();
}
/** The page does something of its own, which leaves focus where it is. */
async function app(id: string) {
	find(`#${id}`).click();
	await frames();
}
async function keys(text: string) {
	await userEvent.keyboard(text);
	await frames();
}
/** Types over what's in the field, with real keys, and stays there. */
async function retype(text: string) {
	input().focus();
	input().select();
	await keys(text || "{Backspace}");
}
/** Types a time in place of the one there, and leaves. */
async function enter(text: string) {
	await retype(text);
	await keys("{Tab}");
}
/** A time in digits no keyboard here has. */
async function paste(text: string) {
	input().focus();
	await userEvent.fill(input(), text);
	await keys("{Tab}");
}
/** What a form sends, each time it's submitted. */
function submits() {
	const got: Array<string> = [];
	form().addEventListener("submit", (event) => {
		event.preventDefault();
		got.push(sent());
	});
	return got;
}
/** What the live region says once typing has paused. */
async function announced() {
	await wait(COUNT_WAIT);
	return [...document.querySelectorAll("[data-inkline-announcer]")]
		.map((region) => region.textContent.trim())
		.join("");
}

/** The server's native field as a script finds it, with what people entered while it loaded. */
function served(id: string, time: string) {
	const native = document.createElement("input");
	native.type = "time";
	native.id = id;
	native.dataset.slot = "control";
	native.value = time;
	document.body.prepend(native);
	return native;
}
async function mountOver(early: Record<string, string>, props: TimePickerCaseProps = {}) {
	const fields = Object.entries(early).map(([id, time]) => served(id, time));
	// Headless, since a label would point at the first of two fields with one id.
	const view = await mountCase(TimePickerCase, { props: { scenario: "headless", ...props } });
	fields.forEach((native) => native.remove());
	await frames();
	return view;
}

describeTargets("time-picker/time-picker", () => {
	for (const scenario of [
		"empty",
		"time",
		"headless",
		"field",
		"custom",
		"persian",
		"readonly",
		"disabled",
		"limits",
	] as const) {
		it(
			`time-picker/deterministic-dom: renders ${scenario} the same on every target that runs in the page`,
			interactive,
			async () => {
				const view = await mountScenario(TimePickerCase, scenario);
				await frames();
				await view.expectParity(scenario);
				await expect(view.container).toHaveNoAxeViolations();
			},
		);
	}

	// Typing.

	for (const scenario of ["default", "headless"] as const) {
		it(
			`time-picker/typing-works: takes a typed time, with no need for the list, ${scenario}`,
			interactive,
			async () => {
				await mount({ scenario });
				await enter("9:30 PM");
				expect([input().value, value(), sent(), isOpen()]).toEqual([
					"9:30 PM",
					"21:30",
					"21:30",
					false,
				]);
			},
		);
	}

	it("time-picker/any-minute: takes a time that isn't in the list", interactive, async () => {
		await mount();
		await enter("9:10");
		expect(listed()).not.toContain("09:10");
		expect([value(), isMarked()]).toEqual(["09:10", false]);
	});

	it(
		"time-picker/says-format: shows an example under the field, and never as a placeholder",
		interactive,
		async () => {
			await mount();
			expect(message()).toBe(EXAMPLE);
			expect(input().hasAttribute("placeholder")).toBe(false);
		},
	);

	it("time-picker/says-format: the example is a time the field takes", interactive, async () => {
		await mount({ min: "09:00", max: "17:00", unavailable: [{ start: "17:00" }] });
		expect(message()).toBe("For example, 4:30 PM");
		await enter("x");
		expect(message()).toBe("Enter a real time, like 4:30 PM");
		await enter("4:30 PM");
		expect([value(), message()]).toEqual(["16:30", "4:30 in the afternoon"]);
	});

	it(
		"time-picker/says-format: finds a free minute between the list's times, and says nothing with none",
		interactive,
		async () => {
			await mount({
				min: "09:00",
				max: "09:30",
				unavailable: [{ start: "09:00", end: "09:20" }, { start: "09:30" }],
				lateUnavailable: [{ start: "09:00", end: "09:30" }, { start: "09:30" }],
			});
			expect(message()).toBe("For example, 9:20 AM");
			await app("late");
			expect(message()).toBe("");
			await enter("x");
			expect(message()).toBe("Unavailable");
		},
	);

	it(
		"time-picker/forgiving-formats: reads a time however people write it",
		interactive,
		async () => {
			await mount();
			for (const [text, time, shows] of [
				["9", "09:00", "9:00 AM"],
				["09", "09:00", "9:00 AM"],
				["9h", "09:00", "9:00 AM"],
				["930", "09:30", "9:30 AM"],
				["9.30", "09:30", "9:30 AM"],
				["9:30", "09:30", "9:30 AM"],
				["9 30", "09:30", "9:30 AM"],
				["9h30", "09:30", "9:30 AM"],
				["9pm", "21:00", "9:00 PM"],
				["9 p.m.", "21:00", "9:00 PM"],
				["9p", "21:00", "9:00 PM"],
				["21:30", "21:30", "9:30 PM"],
				["2130", "21:30", "9:30 PM"],
				["21.30 Uhr", "21:30", "9:30 PM"],
				["12am", "00:00", "12:00 AM"],
				["12pm", "12:00", "12:00 PM"],
			] as const) {
				await enter(text);
				expect([value(), input().value], text).toEqual([time, shows]);
			}
		},
	);

	for (const text of ["25:00", "24:00", "9:75", "9:5", "9:30:15", "9-10", "13am", "noon"]) {
		it(
			`time-picker/never-guesses: ${text} is an error, and its text stays`,
			interactive,
			async () => {
				await mount({ start: "09:30" });
				await enter(text);
				expect([input().value, value(), sent(), message()]).toEqual([text, "none", "", NOT_A_TIME]);
			},
		);
	}

	it(
		"time-picker/bare-hour: with AM and PM, reads a time without either as written, and 12 as noon",
		interactive,
		async () => {
			await mount();
			for (const [text, time] of [
				["2", "02:00"],
				["2:30", "02:30"],
				["12", "12:00"],
			] as const) {
				await enter(text);
				expect(value(), text).toBe(time);
			}
		},
	);

	it(
		"time-picker/bare-hour: takes the other half of the day when only that one is allowed, minutes and all",
		interactive,
		async () => {
			await mount({ min: "13:00", max: "17:00" });
			await enter("2");
			expect(value()).toBe("14:00");
			await enter("2:30");
			expect(value()).toBe("14:30");
			// Neither half is allowed, so it stays as written.
			await enter("12:30");
			expect([input().value, message()]).toEqual(["12:30", "Enter 1:00 PM or later"]);
			// AM and a zero in front each leave no doubt.
			for (const text of ["2am", "02"]) {
				await enter(text);
				expect(value(), text).toBe("none");
			}
		},
	);

	it("time-picker/bare-hour: a taken morning counts as not allowed", interactive, async () => {
		await mount({ unavailable: [{ start: "00:00", end: "12:00" }] });
		await enter("9");
		expect(value()).toBe("21:00");
	});

	it(
		"time-picker/leaves-text-alone: changes nothing while people type, and never moves focus",
		interactive,
		async () => {
			await mount();
			input().focus();
			let typed = "";
			for (const key of "9:30 pm") {
				await keys(key);
				typed += key;
				expect([input().value, document.activeElement === input()]).toEqual([typed, true]);
			}
			expect(changes()).toBe("");
		},
	);

	it(
		"time-picker/validate-late: shows an error once people leave, and takes it away once it's right",
		interactive,
		async () => {
			await mount();
			await retype("9:75");
			expect([isMarked(), message()]).toEqual([false, EXAMPLE]);
			await keys("{Tab}");
			expect([isMarked(), message()]).toEqual([true, NOT_A_TIME]);

			// It's still wrong on the next key, so it still says so.
			input().focus();
			await keys("{End}{Backspace}");
			expect([input().value, isMarked()]).toEqual(["9:7", true]);
			await keys("{Backspace}30");
			expect([input().value, isMarked()]).toEqual(["9:30", false]);
		},
	);

	it(
		"time-picker/validate-late: checks the same wrong text typed again, which fires no change",
		interactive,
		async () => {
			await mount();
			await enter("9:75");
			await retype("");
			expect(isMarked()).toBe(false);
			await keys("9:75");
			await keys("{Tab}");
			expect([isMarked(), message()]).toEqual([true, NOT_A_TIME]);
		},
	);

	it("time-picker/reads-back: says the time with its part of the day", interactive, async () => {
		await mount();
		for (const [text, words] of [
			["9:30 PM", "9:30 at night"],
			["2", "2:00 in the morning"],
			["2pm", "2:00 in the afternoon"],
		] as const) {
			await enter(text);
			expect(message(), text).toBe(words);
		}
	});

	// Limits.

	it(
		"time-picker/error-text: says what's wrong, with the limit, the reason or a time it takes",
		interactive,
		async () => {
			await mount({ min: "09:00", max: "17:00", unavailable: MEETINGS });
			for (const [text, error] of [
				["8:59 am", "Enter 9:00 AM or later"],
				["5:01 pm", "Enter 5:00 PM or earlier"],
				["10:15", "Team meeting"],
				["2 pm", "Unavailable"],
				["soon", "Enter a real time, like 5:00 PM"],
			] as const) {
				await enter(text);
				expect([message(), value(), sent()], text).toEqual([error, "none", ""]);
			}
		},
	);

	it(
		"time-picker/error-look: an error is in words, in its own color, with a thicker border",
		interactive,
		async () => {
			await mount();
			const color = getComputedStyle(line()).color;
			await enter("nope");
			expect([message(), line().hasAttribute("data-error")]).toEqual([NOT_A_TIME, true]);
			expect(getComputedStyle(line()).color).not.toBe(color);
			expect(getComputedStyle(field()).boxShadow).toContain("inset");
		},
	);

	it("time-picker/same-limits: refuses exactly the times the list does", interactive, async () => {
		await mount({ min: "09:00", max: "12:00", unavailable: MEETINGS });
		const isRefused = (each: HTMLElement) => each.getAttribute("aria-disabled") === "true";
		const refused = options().filter(isRefused);
		expect(refused.map((each) => each.dataset.time)).toEqual(["10:00", "10:30"]);
		const expected = [
			["08:30", "none"],
			...options().map((each) => [
				each.dataset.time!,
				isRefused(each) ? "none" : each.dataset.time!,
			]),
			["12:30", "none"],
		] as Array<[string, string]>;
		for (const [time, held] of expected) {
			await enter(time);
			expect(value(), time).toBe(held);
		}
	});

	it(
		"time-picker/past-midnight: from 22:00 to 06:00, the times go past midnight in that order",
		interactive,
		async () => {
			await mount({
				min: "22:00",
				max: "06:00",
				interval: 60,
				unavailable: [{ start: "23:30", end: "00:30", reason: "Break" }],
			});
			expect(listed()).toEqual([
				"22:00",
				"23:00",
				"00:00",
				"01:00",
				"02:00",
				"03:00",
				"04:00",
				"05:00",
				"06:00",
			]);
			for (const [text, held] of [
				["2", "02:00"],
				["10", "22:00"],
				["12:30", "00:30"],
				["6", "06:00"],
				["12", "none"],
				["12:00 pm", "none"],
			] as const) {
				await enter(text);
				expect(value(), text).toBe(held);
			}
			expect(line().textContent).toBe("Enter a time from 10:00 PM to 6:00 AM");
			expect(option("00:00").getAttribute("aria-disabled")).toBe("true");
			expect(option("01:00").hasAttribute("aria-disabled")).toBe(false);
		},
	);

	// The list.

	it(
		"time-picker/opens-on-request: opens on the arrow keys, the button and typing, and never on focus",
		interactive,
		async () => {
			await mount();
			await click(input());
			expect(isOpen()).toBe(false);
			for (const key of ["{ArrowDown}", "{ArrowUp}"]) {
				await keys(key);
				expect(isOpen(), key).toBe(true);
				await keys("{Escape}");
				expect(isOpen(), key).toBe(false);
			}
			await click(button());
			expect([isOpen(), button().getAttribute("aria-expanded")]).toEqual([true, "true"]);
			await click(button());
			expect([isOpen(), input().getAttribute("aria-expanded")]).toEqual([false, "false"]);
			await keys("9");
			expect(isOpen()).toBe(true);
		},
	);

	it(
		"time-picker/opens-on-request: stays closed when text comes without focus, as autofill's does",
		interactive,
		async () => {
			await mount();
			input().value = "9";
			input().dispatchEvent(new Event("input", { bubbles: true }));
			await frames();
			expect(isOpen()).toBe(false);
		},
	);

	it(
		"time-picker/opens-on-request: stays closed when people leave as it's about to open",
		interactive,
		async () => {
			await mount();
			input().focus();
			document.execCommand("insertText", false, "9");
			input().blur();
			await frames();
			await frames();
			expect(isOpen()).toBe(false);
		},
	);

	for (const lock of ["readonly", "disabled"] as const) {
		it(
			`time-picker/opens-on-request: ${lock} closes it, and it opens again once that's over`,
			interactive,
			async () => {
				await mount({ lock });
				const ways = {
					key: () => keys("{ArrowDown}"),
					button: () => click(button()),
					typing: () => retype("9"),
				};
				for (const [way, open] of Object.entries(ways)) {
					input().focus();
					await open();
					expect(isOpen(), way).toBe(true);
					await app("lock");
					expect(isOpen(), way).toBe(false);
					expect(field().dataset.state, way).toBe("closed");
					expect(input().hasAttribute("aria-activedescendant"), way).toBe(false);
					await app("lock");
					expect([isOpen(), input().getAttribute("aria-expanded")], way).toEqual([false, "false"]);
				}
			},
		);
	}

	for (const [props, start, time] of [
		[{}, "", "09:00"],
		[{ openAt: "13:10" }, "", "13:30"],
		[{ openAt: "13:00" }, "10:30", "10:30"],
		[{ openAt: "13:00" }, "10:40", "11:00"],
		[{ min: "14:00" }, "", "14:00"],
		[{ min: "22:00", max: "06:00", openAt: "01:00" }, "", "01:00"],
		[{ max: "08:00" }, "", "00:00"],
	] as const) {
		it(
			`time-picker/opens-near: with ${JSON.stringify(props)} and ${start || "no time"}, opens at ${time}`,
			interactive,
			async () => {
				await mount({ ...props, start });
				input().focus();
				await keys("{ArrowDown}");
				expect(highlighted()).toBe(time);
			},
		);
	}

	for (const [way, open] of [
		["the button", () => click(button())],
		["Alt with Down", () => keys("{Alt>}{ArrowDown}{/Alt}")],
	] as const) {
		it(
			`time-picker/opens-near: ${way} scrolls the list to the field's time, with nothing highlighted`,
			interactive,
			async () => {
				await mount({ start: "13:30" });
				input().focus();
				await open();
				// Its place and its height settle in the frames after it opens.
				await wait(100);
				expect(highlighted()).toBeUndefined();
				const [box, row] = [list(), option("13:30")].map((part) => part.getBoundingClientRect());
				expect(row!.top - box!.top).toBeGreaterThanOrEqual(0);
				expect(row!.top - box!.top).toBeLessThan(row!.height);
			},
		);
	}

	it(
		"time-picker/opens-near: a refused time opens the list beside the ones that are free",
		interactive,
		async () => {
			await mount({ unavailable: MEETINGS });
			await enter("10:30 am");
			input().focus();
			await keys("{ArrowDown}");
			expect(highlighted()).toBe("10:30");
		},
	);

	it(
		"time-picker/narrows: typing leaves the times it could mean, and closes the list with none",
		interactive,
		async () => {
			await mount();
			input().focus();
			await keys("2");
			expect(listed()).toEqual([
				"02:00",
				"02:30",
				"14:00",
				"14:30",
				"20:00",
				"20:30",
				"21:00",
				"21:30",
				"22:00",
				"22:30",
				"23:00",
				"23:30",
			]);
			expect(highlighted()).toBeUndefined();
			await keys("p");
			expect(listed()).toEqual(["14:00", "14:30"]);
			await retype("");
			expect(isOpen()).toBe(false);
			await keys("9:1");
			expect(isOpen()).toBe(false);
		},
	);

	it(
		"time-picker/narrows: asked for with nothing that fits, it shows every time, until people type again",
		interactive,
		async () => {
			await mount();
			input().focus();
			await keys("9:10");
			await click(button());
			expect([isOpen(), listed().length]).toEqual([true, 48]);
			await keys("{ArrowDown}");
			expect(highlighted()).toBe("09:30");
			await keys("{Escape}");
			await keys("{ArrowDown}");
			expect([isOpen(), listed().length, highlighted()]).toEqual([true, 48, "09:30"]);
			await keys("{Backspace}{Backspace}");
			expect(listed()).toEqual(["09:00", "09:30", "21:00", "21:30"]);
		},
	);

	it(
		"time-picker/keys: Down and Up move and stop at the ends, and pages move ten",
		interactive,
		async () => {
			await mount({ min: "09:00", max: "17:00" });
			input().focus();
			for (const [key, time] of [
				["{ArrowDown}", "09:00"],
				["{ArrowUp}", "09:00"],
				["{ArrowDown}", "09:30"],
				["{PageDown}", "14:30"],
				["{PageDown}", "17:00"],
				["{ArrowDown}", "17:00"],
				["{PageUp}", "12:00"],
			] as const) {
				await keys(key);
				expect(highlighted(), key).toBe(time);
			}
			const [box, row] = [list(), option("12:00")].map((part) => part.getBoundingClientRect());
			expect(row!.top).toBeGreaterThanOrEqual(box!.top);
			expect(row!.bottom).toBeLessThanOrEqual(box!.bottom);
		},
	);

	it(
		"time-picker/keys: Alt with Down opens without a highlight, and Alt with Up closes",
		interactive,
		async () => {
			await mount();
			input().focus();
			await keys("{Alt>}{ArrowDown}{/Alt}");
			expect([isOpen(), highlighted()]).toEqual([true, undefined]);
			await keys("{Alt>}{ArrowUp}{/Alt}");
			expect(isOpen()).toBe(false);
		},
	);

	it("time-picker/keys: Tab picks the highlighted time and goes on", interactive, async () => {
		await mount();
		input().focus();
		await keys("{ArrowDown}");
		await keys("{ArrowDown}");
		await keys("{Tab}");
		expect([value(), changes(), isOpen()]).toEqual(["09:30", "09:30", false]);
		expect(document.activeElement).not.toBe(input());
	});

	it(
		"time-picker/keys: Escape closes only the list, and passes on once it's closed",
		interactive,
		async () => {
			await mount({ start: "10:00" });
			let heard = 0;
			form().addEventListener("keydown", ({ key }) => {
				heard += key === "Escape" ? 1 : 0;
			});
			input().focus();
			await keys("{ArrowDown}");
			await keys("{ArrowDown}");
			await keys("{Escape}");
			expect([isOpen(), heard, value()]).toEqual([false, 0, "10:00"]);
			await keys("{Escape}");
			expect(heard).toBe(1);
		},
	);

	it("time-picker/keys: leaves an input method's own keys alone", interactive, async () => {
		await mount();
		input().focus();
		for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
			input().dispatchEvent(
				new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, ...init }),
			);
			await frames();
			expect(isOpen()).toBe(false);
		}
	});

	it(
		"time-picker/keeps-focus: focus stays in the field as it opens, after a pick and after Escape",
		interactive,
		async () => {
			await mount();
			const isHere = () => document.activeElement === input();
			await click(button());
			expect([isOpen(), isHere()]).toEqual([true, true]);
			await click(option("10:00"));
			expect([isOpen(), value(), input().value, isHere()]).toEqual([
				false,
				"10:00",
				"10:00 AM",
				true,
			]);
			await keys("{ArrowDown}");
			await keys("{ArrowDown}");
			await keys("{Enter}");
			expect([isOpen(), value(), isHere()]).toEqual([false, "10:30", true]);
			await keys("{ArrowDown}");
			await keys("{Escape}");
			expect([isOpen(), isHere()]).toEqual([false, true]);
		},
	);

	it("time-picker/keeps-focus: leaving the field closes the list", interactive, async () => {
		await mount();
		await click(button());
		await click(find("#send").parentElement!.querySelector("label")!);
		input().blur();
		await frames();
		expect(isOpen()).toBe(false);
	});

	it(
		"time-picker/enter-submits: Enter with a highlight only picks, and with none submits the text",
		interactive,
		async () => {
			await mount();
			const got = submits();
			input().focus();
			await keys("{ArrowDown}");
			await keys("{Enter}");
			expect([got, value()]).toEqual([[], "09:00"]);
			await retype("9:10");
			await keys("{Enter}");
			expect([got, input().value, isOpen()]).toEqual([["09:10"], "9:10 AM", false]);
		},
	);

	it(
		"time-picker/taken-times: a taken time can be reached and not picked, and the list stays",
		interactive,
		async () => {
			await mount({ unavailable: MEETINGS, start: "09:30" });
			input().focus();
			await keys("{ArrowDown}");
			await keys("{ArrowDown}");
			expect(highlighted()).toBe("10:00");
			await keys("{Enter}");
			expect([isOpen(), value()]).toEqual([true, "09:30"]);
			await click(option("10:30"));
			expect([isOpen(), value()]).toEqual([true, "09:30"]);
			await keys("{ArrowDown}");
			await keys("{ArrowDown}");
			await keys("{Enter}");
			expect([isOpen(), value()]).toEqual([false, "11:00"]);
		},
	);

	it(
		"time-picker/taken-look: a taken time has its reason in words beside it, at full strength",
		interactive,
		async () => {
			await mount({ unavailable: MEETINGS });
			const reason = (time: string) =>
				option(time).querySelector('[data-slot="reason"]')?.textContent;
			expect(["10:30", "14:00", "11:00"].map(reason)).toEqual([
				"Team meeting",
				"Unavailable",
				undefined,
			]);
			await click(button());
			expect(getComputedStyle(option("10:30")).opacity).toBe("1");
		},
	);

	it(
		"time-picker/highlight-look: the picked time has a check mark, and the highlighted one an outline",
		interactive,
		async () => {
			await mount({ start: "09:30" });
			input().focus();
			await keys("{ArrowDown}");
			await keys("{ArrowDown}");
			const look = (time: string) => [
				getComputedStyle(option(time).querySelector('[data-slot="check"]')!).visibility,
				getComputedStyle(option(time)).outlineStyle,
			];
			expect(["09:30", "10:00", "10:30"].map(look)).toEqual([
				["visible", "none"],
				["hidden", "solid"],
				["hidden", "none"],
			]);
		},
	);

	it(
		"time-picker/count-announced: says how many times are left once typing pauses",
		interactive,
		async () => {
			await mount();
			input().focus();
			await keys("9:3");
			expect(await announced()).toBe("2 times");
			await keys("p");
			await expect.poll(announced, { timeout: 5000 }).toContain("1 time");
		},
	);

	it(
		"time-picker/count-announced: says nothing once the list has closed",
		interactive,
		async () => {
			await mount();
			input().focus();
			await keys("9");
			expect(isOpen()).toBe(true);
			await keys("{Escape}");
			expect([isOpen(), await announced()]).toEqual([false, ""]);
		},
	);

	// Its room and its look.

	it("time-picker/fits-screen: the list fits a small screen", interactive, async () => {
		await page.viewport(320, 256);
		await mount({ unavailable: MEETINGS });
		input().focus();
		await keys("{ArrowDown}");
		await wait(100);
		const box = list().getBoundingClientRect();
		expect(box.top).toBeGreaterThanOrEqual(0);
		expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
		expect(box.right).toBeLessThanOrEqual(window.innerWidth);
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
	});

	for (const [size, height] of [
		["xs", 24],
		["sm", 32],
		["md", 36],
		["lg", 40],
		["xl", 48],
	] as const) {
		it(
			`time-picker/one-field: at ${size}, it's as tall as the Input, in every state`,
			interactive,
			async () => {
				await mount({ size, unavailable: MEETINGS });
				const tall = () => Math.round(field().getBoundingClientRect().height * 100) / 100;
				expect(tall()).toBe(height);
				await enter("nope");
				expect(tall()).toBe(height);
				await click(button());
				for (const each of options()) {
					expect(each.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
				}
			},
		);
	}

	it(
		"time-picker/target-size: the smallest input and its button take a press of 24 × 24px",
		interactive,
		async () => {
			await mount({ size: "xs" });
			for (const part of [input(), button()]) {
				const box = part.getBoundingClientRect();
				const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
				for (const [dx, dy] of [
					[-11.5, 0],
					[11.5, 0],
					[0, -11.5],
					[0, 11.5],
				] as const) {
					expect(document.elementFromPoint(x + dx, y + dy), `${dx} ${dy}`).toBe(part);
				}
			}
		},
	);

	it(
		"time-picker/stable-size: the browser's time field is as tall as the text one",
		interactive,
		async () => {
			for (const size of ["xs", "sm", "md", "lg", "xl"] as const) {
				const view = await mount({ size });
				const tall = () => root().getBoundingClientRect().height;
				const text = tall();
				input().type = "time";
				expect(tall(), size).toBe(text);
				await view.unmount();
			}
		},
	);

	it(
		"time-picker/follows-direction: the button is at the end, and a time keeps its own order",
		interactive,
		async () => {
			await mount({ dir: "rtl", start: "21:30" });
			const [icon, box] = [button(), field()].map((part) => part.getBoundingClientRect());
			expect(icon!.right).toBeLessThan(box!.left + box!.width / 2);
			expect(rotation(button())).toBe("none");
			for (const part of [input(), line()]) {
				const { unicodeBidi, textAlign } = getComputedStyle(part);
				expect([unicodeBidi, textAlign]).toEqual(["plaintext", "right"]);
			}
			await click(button());
			const [label, row] = [option("21:30").firstElementChild!, option("21:30")];
			expect(getComputedStyle(label).unicodeBidi).toBe("plaintext");
			expect(row.getBoundingClientRect().right - label.getBoundingClientRect().right).toBeLessThan(
				16,
			);
		},
	);

	it("keeps its clock upright while the list is open", interactive, async () => {
		await mount();
		await click(button());
		expect(rotation(button())).toBe("none");
	});

	// Language.

	for (const [locale, text, shows] of [
		["en-US", "9:30 PM", "9:30 PM"],
		["de-DE", "21.30 Uhr", "21:30"],
		["fa-IR", "۲۱:۳۰", "۲۱:۳۰"],
		["en-US-u-hc-h23", "9:30pm", "21:30"],
		["en-US-u-hc-h11", "9:30pm", "9:30 PM"],
	] as const) {
		it(`time-picker/locale-clock: in ${locale}, reads ${text}`, interactive, async () => {
			await mount({ locale });
			await paste(text);
			expect([value(), input().value]).toEqual(["21:30", shows]);
			expect(option("21:30").textContent.trim()).toBe(shows);
		});
	}

	// Noon is where `h11` differs, since it writes 0:00 PM.
	it(
		"time-picker/locale-clock: an h11 clock has AM and PM, and 12 at noon",
		interactive,
		async () => {
			await mount({ locale: "en-US-u-hc-h11" });
			await enter("12:15");
			expect([value(), input().value]).toEqual(["12:15", "12:15 PM"]);
			await enter("12:15 am");
			expect([value(), input().value]).toEqual(["00:15", "12:15 AM"]);
		},
	);

	it(
		"time-picker/language: the line and the list have their language, and labels are the page's",
		interactive,
		async () => {
			await mount({
				locale: "de-DE",
				labels: {
					open: "Zeiten zeigen",
					list: "Zeiten",
					example: "Zum Beispiel {time}",
					notTime: "Geben Sie eine Uhrzeit ein, zum Beispiel {time}",
				},
			});
			expect([line().lang, list().lang]).toEqual(["de-DE", "de-DE"]);
			expect(message()).toBe("Zum Beispiel 21:30");
			expect([button(), list()].map((part) => part.getAttribute("aria-label"))).toEqual([
				"Zeiten zeigen",
				"Zeiten",
			]);
			await enter("x");
			expect(message()).toBe("Geben Sie eine Uhrzeit ein, zum Beispiel 21:30");
		},
	);

	it(
		"time-picker/follows-changes: a new locale writes the same time again",
		interactive,
		async () => {
			await mount({ start: "21:30", lateLocale: "de-DE" });
			await app("late");
			expect([input().value, value(), sent(), message(), changes()]).toEqual([
				"21:30",
				"21:30",
				"21:30",
				"9:30 abends",
				"",
			]);
			expect(input().validationMessage).toBe("");
		},
	);

	for (const [text, shows] of [
		["9:30 PM", "21:30"],
		["soon", "soon"],
	] as const) {
		it(
			`time-picker/follows-changes: a new locale turns a refused ${text} into ${shows}`,
			interactive,
			async () => {
				await mount({ max: "20:00", lateLocale: "de-DE" });
				await enter(text);
				await app("late");
				expect([input().value, value()]).toEqual([shows, "none"]);
				expect(message()).toBe(
					text === "soon" ? "Enter a real time, like 20:00" : "Enter 20:00 or earlier",
				);
			},
		);
	}

	it(
		"time-picker/follows-changes: a limit that moves past the time keeps it, with its error",
		interactive,
		async () => {
			await mount({ lateMax: "20:00" });
			await enter("9:30 PM");
			await app("late");
			expect([input().value, value(), sent(), message(), changes()]).toEqual([
				"9:30 PM",
				"21:30",
				"21:30",
				"Enter 8:00 PM or earlier",
				"21:30",
			]);
			expect(input().validationMessage).toBe("Enter 8:00 PM or earlier");
			expect(form().checkValidity()).toBe(false);
		},
	);

	it(
		"time-picker/follows-changes: a limit that lets a refused time in makes it the value, once",
		interactive,
		async () => {
			await mount({ max: "20:00", lateMax: "22:00" });
			await enter("9:30 PM");
			expect(changes()).toBe("");
			await app("late");
			expect([value(), sent(), message(), changes()]).toEqual([
				"21:30",
				"21:30",
				"9:30 at night",
				"21:30",
			]);
			expect(input().validationMessage).toBe("");
		},
	);

	it(
		"time-picker/follows-changes: a taken time that's added counts at once",
		interactive,
		async () => {
			await mount({ start: "10:30", lateUnavailable: MEETINGS });
			await app("late");
			expect([message(), value()]).toEqual(["Team meeting", "10:30"]);
			expect(option("10:30").getAttribute("aria-disabled")).toBe("true");
		},
	);

	it(
		"time-picker/follows-changes: nothing changes under people's hands, and it counts once they stop",
		interactive,
		async () => {
			await mount({ max: "20:00", lateMax: "22:00", lateLocale: "de-DE" });
			await retype("9:30 PM");
			await app("late");
			expect([input().value, changes()]).toEqual(["9:30 PM", ""]);
			await keys("{Tab}");
			expect([input().value, changes(), message()]).toEqual(["21:30", "21:30", "9:30 abends"]);
		},
	);

	// Before the script. On Astro there's never one, so this is all people get there.

	it("time-picker/before-script: is a native time field that its form sends, where no script runs", async () => {
		await mount({ start: "21:30", min: "09:00", max: "22:00", required: true });
		if (input().type !== "time") {
			// The six targets that run one have taken over by now, so `ssr.*.html` holds theirs.
			expect(sent()).toBe("21:30");
			return;
		}
		expect([input().min, input().max, input().required]).toEqual(["09:00", "22:00", true]);
		expect(input().hasAttribute("role")).toBe(false);
		expect(button()).toBeNull();
		expect(list()).toBeNull();
		expect(message()).toBe("");
		expect(sent()).toBe("21:30");
		input().focus();
		await userEvent.fill(input(), "10:30");
		expect(sent()).toBe("10:30");
		await userEvent.fill(input(), "23:00");
		expect(form().checkValidity()).toBe(false);
	});

	for (const start of ["", "09:30"]) {
		it(
			`time-picker/keeps-early-time: a time entered before the script becomes the value, once, over ${start || "none"}`,
			interactive,
			async () => {
				await mountOver({ time: "21:30" }, { start });
				expect([input().type, input().value, message(), sent(), changes()]).toEqual([
					"text",
					"9:30 PM",
					"9:30 at night",
					"21:30",
					"21:30",
				]);
			},
		);
	}

	it(
		"time-picker/keeps-early-time: takes one the browser gives with its seconds",
		interactive,
		async () => {
			await mountOver({ time: "21:30:00" });
			expect([input().value, changes()]).toEqual(["9:30 PM", "21:30"]);
		},
	);

	it("time-picker/keeps-early-time: each field on a page keeps its own", interactive, async () => {
		await mountOver({ time: "09:30", end: "17:00" }, { scenario: "two" });
		expect([input().value, find<HTMLInputElement>("#end").value]).toEqual(["9:30 AM", "5:00 PM"]);
		expect(Object.fromEntries(new FormData(form()))).toEqual({ time: "09:30", end: "17:00" });
	});

	it(
		"time-picker/keeps-early-time: one that's refused stays, with its error",
		interactive,
		async () => {
			await mountOver({ time: "21:30" }, { max: "20:00" });
			expect([input().value, message(), sent()]).toEqual([
				"9:30 PM",
				"Enter 8:00 PM or earlier",
				"",
			]);
			expect(input().validity.valid).toBe(false);
		},
	);

	it(
		"time-picker/keeps-early-time: a cleared field stays empty, and an untouched one says nothing",
		interactive,
		async () => {
			const view = await mountOver({ time: "" }, { start: "09:30" });
			expect([input().value, sent(), changes()]).toEqual(["", "", "none"]);
			await view.unmount();
			await mountOver({ time: "09:30" }, { start: "09:30" });
			expect([input().value, changes()]).toEqual(["9:30 AM", ""]);
		},
	);

	// Its value and its form.

	it("time-picker/iso-times: every time in and out is HH:mm", interactive, async () => {
		await mount({ min: "09:00", start: "09:30" });
		expect(input().value).toBe("9:30 AM");
		await enter("9:30 PM");
		expect([changes(), sent()]).toEqual(["21:30", "21:30"]);
	});

	it(
		"time-picker/controllable: reports each change once, and is empty while the text isn't a time",
		interactive,
		async () => {
			await mount();
			for (const text of ["9", "9:00", "nope", "nor this"]) {
				await enter(text);
			}
			expect(changes()).toBe("09:00 none");
			await app("preset");
			expect([input().value, message(), isMarked(), changes()]).toEqual([
				"2:00 PM",
				"2:00 in the afternoon",
				false,
				"09:00 none 14:00",
			]);
		},
	);

	it("time-picker/controllable: works unbound", interactive, async () => {
		await mount({ scenario: "unbound" });
		await enter("9pm");
		expect([input().value, sent()]).toEqual(["9:00 PM", "21:00"]);
	});

	it(
		"time-picker/controllable: a value past a limit stays, with its error at once, until people type",
		interactive,
		async () => {
			await mount({ start: "21:30", max: "20:00" });
			expect([message(), sent(), isMarked()]).toEqual(["Enter 8:00 PM or earlier", "21:30", true]);
			input().focus();
			await keys("{Tab}");
			expect(changes()).toBe("");
			await enter("9:00 PM");
			expect([value(), sent()]).toEqual(["none", ""]);
		},
	);

	for (const locale of ["en-US", "de-DE", "fa-IR"]) {
		it(
			`time-picker/submits-iso: in ${locale}, sends HH:mm for a typed time and a picked one`,
			interactive,
			async () => {
				await mount({ locale });
				await enter("21:30");
				expect(sent()).toBe("21:30");
				await click(button());
				await click(option("22:00"));
				expect(sent()).toBe("22:00");
			},
		);
	}

	// The browser types the last key. Then the change and the submit come in one task, as with a fast
	// Enter, before any framework draws.
	it(
		"time-picker/submits-iso: sends the time when Enter follows the last key at once",
		interactive,
		async () => {
			await mount();
			await enter("nope");
			const got = submits();
			await retype("9p");
			document.execCommand("insertText", false, "m");
			input().dispatchEvent(new Event("change", { bubbles: true }));
			find("#send").click();
			expect(got).toEqual(["21:00"]);
			// And the other way round: a good time made bad doesn't go.
			await frames();
			input().select();
			document.execCommand("insertText", false, "25:00");
			input().dispatchEvent(new Event("change", { bubbles: true }));
			find("#send").click();
			expect(got).toEqual(["21:00"]);
		},
	);

	it(
		"time-picker/submits-iso: real Enter keys send the time, and leave the list closed",
		interactive,
		async () => {
			await mount();
			const got = submits();
			input().focus();
			await userEvent.keyboard("9:30pm{Enter}");
			await frames();
			await frames();
			expect([got, isOpen()]).toEqual([["21:30"], false]);
		},
	);

	it(
		"time-picker/submits-iso: disabled sends nothing, and a form it names gets it from outside",
		interactive,
		async () => {
			const view = await mount({ start: "09:30", disabled: true });
			expect(sent()).toBe("");
			await view.unmount();
			await mount({ scenario: "outside", start: "09:30" });
			expect(sent()).toBe("09:30");
		},
	);

	// 02:30 is the time daylight saving skips where it starts at 2 AM.
	it("time-picker/same-time: the same time is typed, picked and sent", interactive, async () => {
		await mount();
		await enter("2:30");
		expect([value(), input().value, sent()]).toEqual(["02:30", "2:30 AM", "02:30"]);
		await enter("");
		expect(value()).toBe("none");
		await click(button());
		await click(option("02:30"));
		expect([value(), input().value, sent()]).toEqual(["02:30", "2:30 AM", "02:30"]);
	});

	it(
		"time-picker/form-reset: a reset brings back the first value, and clears refused text",
		interactive,
		async () => {
			await mount({ start: "09:30" });
			for (const text of ["9:30 PM", "nope"]) {
				await enter(text);
				form().reset();
				await expect.poll(() => input().value).toBe("9:30 AM");
				await frames();
				expect([value(), sent(), isMarked(), input().validationMessage], text).toEqual([
					"09:30",
					"09:30",
					false,
					"",
				]);
			}
		},
	);

	it(
		"time-picker/form-reset: clears refused text when there was never a value",
		interactive,
		async () => {
			await mount();
			await enter("nope");
			form().reset();
			await expect.poll(message).toBe(EXAMPLE);
			expect([input().value, input().validity.valid, isMarked(), changes()]).toEqual([
				"",
				true,
				false,
				"",
			]);
		},
	);

	it(
		"time-picker/form-reset: another form's reset changes nothing, and neither does one the page stops",
		interactive,
		async () => {
			await mount({ start: "09:30" });
			await enter("9:30 PM");
			find<HTMLFormElement>("#other").reset();
			await frames();
			expect(value()).toBe("21:30");
			form().addEventListener("reset", (event) => event.preventDefault());
			form().reset();
			await frames();
			expect([value(), input().value]).toEqual(["21:30", "9:30 PM"]);
		},
	);

	it(
		"time-picker/native-validity: an error is the input's own, stops the form, and then shows",
		interactive,
		async () => {
			await mount();
			await retype("9:75");
			expect(isMarked()).toBe(false);
			expect(form().checkValidity()).toBe(false);
			expect(input().validationMessage).toBe(NOT_A_TIME);
			await frames();
			expect([message(), isMarked()]).toEqual([NOT_A_TIME, true]);
		},
	);

	it(
		"time-picker/native-validity: stops an empty required field, and never a read-only or disabled one",
		interactive,
		async () => {
			const view = await mount({ required: true });
			expect(input().validity.valueMissing).toBe(true);
			await view.unmount();
			for (const lock of [{ readonly: true }, { disabled: true }]) {
				const locked = await mount({ ...lock, max: "08:00", start: "09:30" });
				expect([form().checkValidity(), message(), isMarked()]).toEqual([
					true,
					"9:30 in the morning",
					false,
				]);
				await locked.unmount();
			}
		},
	);

	// Its markup.

	it(
		"time-picker/works-in-field: a Field names it, describes it and marks it",
		interactive,
		async () => {
			const view = await mount({ scenario: "field", error: "Just taken", required: true });
			await expect
				.element(view.getByRole("combobox", { name: "Pickup time" }))
				.toHaveAccessibleDescription(`We open at nine. Just taken ${EXAMPLE}`);
			expect([isMarked(), input().required]).toEqual([true, true]);
		},
	);

	it(
		"time-picker/root-attributes: classes and attributes land on the root, and id on the input",
		interactive,
		async () => {
			await mount({ scenario: "custom" });
			expect(root().classList.contains("mine")).toBe(true);
			expect(root().classList.contains("time-picker")).toBe(true);
			expect([root().dataset.testid, root().title, root().id]).toEqual(["root", "Hi", ""]);
			expect(input().tagName).toBe("INPUT");
			expect(button().querySelector(".own")).not.toBeNull();
		},
	);

	it(
		"time-picker/dev-warnings: warns about a missing name, bad times and a bad interval",
		interactive,
		async () => {
			allowConsole(/^\[ITimePicker\] /, "it makes the mistakes a Time Picker warns about");
			await mount({
				scenario: "wrong",
				start: "9:30",
				min: "24:00",
				openAt: "nine",
				interval: 0,
				unavailable: [{ start: "10", end: "11:00" }],
			});
			const said = capturedConsole()
				.map((entry) => JSON.stringify(entry))
				.filter((text) => text.includes("[ITimePicker]"))
				.join("\n");
			for (const problem of [
				"has no name. Give it a <label for>",
				"can't read its value",
				"can't read its min",
				"can't read its openAt",
				"can't read its unavailable start",
				"can't use an interval of 0",
			]) {
				expect(said).toContain(problem);
			}
			// It still works, with what it could read.
			expect(options()).toHaveLength(48);
		},
	);

	it(
		"time-picker/combobox: is one native text input with the combobox role",
		interactive,
		async () => {
			const view = await mount();
			await expect.element(view.getByRole("combobox", { name: "Pickup time" })).toBeInTheDocument();
			expect(
				["type", "aria-autocomplete", "aria-controls"].map((name) => input().getAttribute(name)),
			).toEqual(["text", "list", "time-panel"]);
			expect(list().getAttribute("role")).toBe("listbox");
		},
	);

	it(
		"time-picker/named: the input, the button, the list and each time have a name",
		interactive,
		async () => {
			const view = await mount({ unavailable: MEETINGS });
			await click(button());
			for (const [role, name] of [
				["combobox", "Pickup time"],
				["button", "Show times"],
				["listbox", "Times"],
				["option", "9:30 AM"],
				["option", "10:00 AM Team meeting"],
			] as const) {
				await expect.element(view.getByRole(role, { name, exact: true })).toBeInTheDocument();
			}
			await expect(view.container).toHaveNoAxeViolations();
		},
	);

	it(
		"time-picker/described: the line comes after the page's own description",
		interactive,
		async () => {
			await mount({ describedby: "hint" });
			expect(input().getAttribute("aria-describedby")).toBe("hint time-message");
		},
	);

	it("time-picker/invalid-state: is there only while an error shows", interactive, async () => {
		await mount();
		expect(input().hasAttribute("aria-invalid")).toBe(false);
		await enter("nope");
		expect(isMarked()).toBe(true);
		await enter("9");
		expect(input().hasAttribute("aria-invalid")).toBe(false);
	});

	it("time-picker/not-live: the line isn't a live region", async () => {
		await mount();
		expect([line().hasAttribute("aria-live"), line().hasAttribute("role")]).toEqual([false, false]);
	});

	it(
		"time-picker/active-option: names the highlighted time, and is gone with the highlight",
		interactive,
		async () => {
			await mount();
			input().focus();
			expect(input().hasAttribute("aria-activedescendant")).toBe(false);
			await keys("{ArrowDown}");
			expect(input().getAttribute("aria-activedescendant")).toBe("time-option-0900");
			expect(option("09:00").dataset.active).toBe("true");
			await keys("9");
			expect(input().hasAttribute("aria-activedescendant")).toBe(false);
			await keys("{ArrowDown}");
			expect(highlighted()).toBe("09:00");
			await keys("{Escape}");
			expect(input().hasAttribute("aria-activedescendant")).toBe(false);
		},
	);

	it(
		"time-picker/option-state: the field's time is selected, and each taken one disabled",
		interactive,
		async () => {
			await mount({ unavailable: MEETINGS, start: "09:30" });
			const having = (attribute: string) =>
				options()
					.filter((each) => each.getAttribute(attribute) === "true")
					.map((each) => each.dataset.time);
			expect(having("aria-selected")).toEqual(["09:30"]);
			expect(having("aria-disabled")).toEqual(["10:00", "10:30", "14:00"]);
			expect(option("10:00").getAttribute("aria-selected")).toBe("false");
			await retype("11");
			expect([value(), having("aria-selected")]).toEqual(["09:30", ["11:00"]]);
		},
	);

	it(
		"time-picker/readonly-plain: read-only has no list, no button and no combobox role, and sends its time",
		interactive,
		async () => {
			const view = await mount({ readonly: true, start: "09:30" });
			await expect.element(view.getByRole("textbox", { name: "Pickup time" })).toBeInTheDocument();
			expect([button(), list()]).toEqual([null, null]);
			input().focus();
			await keys("{ArrowDown}");
			expect(sent()).toBe("09:30");
			expect(getComputedStyle(field()).borderTopStyle).toBe("dashed");
		},
	);

	it(
		"time-picker/deterministic-dom: typing or picking never replaces the input",
		interactive,
		async () => {
			await mount({ start: "09:30" });
			const before = input();
			await enter("9pm");
			await click(button());
			await click(option("10:00"));
			expect(input()).toBe(before);
			expect(before.value).toBe("10:00 AM");
		},
	);

	it(
		"time-picker/data-attributes: its parts have data-slot, each option its time, and the root its size",
		interactive,
		async () => {
			await mount({ size: "lg", max: "00:30" });
			expect(root().dataset.size).toBe("lg");
			const parts = root().querySelectorAll<HTMLElement>(
				":scope > [data-slot], :scope > [data-slot] > [data-slot]",
			);
			expect([...parts].map((part) => part.dataset.slot)).toEqual([
				"field",
				"control",
				"arrow",
				"panel",
				"value",
				"message",
			]);
			expect(listed()).toEqual(["00:00", "00:30"]);
		},
	);
});

function rotation(element: Element) {
	return getComputedStyle(element).rotate;
}
