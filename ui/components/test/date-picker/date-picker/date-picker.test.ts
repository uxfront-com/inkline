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

import type { UnavailableDates } from "../../../src/components/calendar/types.ts";
import DatePickerCase from "./DatePickerCase.uf.tsx";
import type { DatePickerCaseProps } from "./DatePickerCase.uf.tsx";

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
afterEach(() => {
	document
		.querySelectorAll("[data-inkline-announcer]")
		.forEach((region) => region.replaceChildren());
});

const TODAY = "2026-12-23";
const CLOSED: Array<UnavailableDates> = [
	{ weekdays: [7], reason: "Closed on Sundays" },
	{ start: "2026-12-25", reason: "Closed for Christmas" },
];
const EXAMPLE = "For example, 12/31/2026";
const NOT_A_DATE = "Enter a real date, like 12/31/2026";
const END_FIRST = "Enter an end date on or after the start date";

/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

async function mount(props: DatePickerCaseProps = {}) {
	const view = await mountCase(DatePickerCase, { props });
	await frames();
	return view;
}

const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
	document.querySelector<T>(selector)!;
const start = () => find<HTMLInputElement>("#date");
const end = () => find<HTMLInputElement>("#date-end");
const form = () => find<HTMLFormElement>("#form");
const line = () => find("#date-message");
const message = () => line().textContent.trim();
const button = () => find<HTMLButtonElement>('button[data-slot="toggle"]');
const popup = () => find("#date-popup");
const root = () => line().parentElement!;
const isOpen = () => popup().matches(":popover-open");
const day = (date: string) => popup().querySelector<HTMLElement>(`[data-date="${date}"]`)!;
const focusedDate = () => (document.activeElement as HTMLElement | null)?.dataset?.date;
const isMarked = (input: HTMLElement) => input.getAttribute("aria-invalid") === "true";
const value = () => find("#value").textContent.trim();
/** Each change the page heard of, in order. */
const changes = () => find("#values").textContent.trim();
const sent = () => (new FormData(form()).getAll("date") as Array<string>).join(" ");

/** Presses an element, an unavailable day too, which Playwright waits on otherwise. */
async function click(element: HTMLElement) {
	await userEvent.click(element, { force: true });
	await frames();
}
const app = (id: string) => click(find(`#${id}`));

async function keys(text: string) {
	await userEvent.keyboard(text);
	await frames();
}
/** Selects what's in an input and types over it, with real keys, and stays there. */
async function retype(input: HTMLInputElement, text: string) {
	input.focus();
	input.select();
	await keys(text ? text.replaceAll("{", "{{") : "{Backspace}");
}
/** Types a date in place of the one there, and leaves. */
async function enter(input: HTMLInputElement, text: string) {
	await retype(input, text);
	await keys("{Tab}");
}
/** A date in digits no keyboard here has. */
async function paste(input: HTMLInputElement, text: string) {
	input.focus();
	await userEvent.fill(input, text);
	await keys("{Tab}");
}
async function open() {
	button().focus();
	await keys("{Enter}");
	await expect.poll(isOpen).toBe(true);
	await expect.poll(focusedDate).toBeTruthy();
	await frames();
}
async function closed() {
	await expect.poll(isOpen).toBe(false);
	await frames();
}

/** Presses a day, and runs each frame it asks for before a framework can draw, as on a slow device. */
async function pressBeforeDrawing(date: string) {
	const real = window.requestAnimationFrame;
	const asked: Array<FrameRequestCallback> = [];
	window.requestAnimationFrame = (then) => asked.push(then);
	try {
		day(date).click();
		while (asked.length) {
			asked.shift()!(performance.now());
		}
	} finally {
		window.requestAnimationFrame = real;
	}
	await new Promise((resolve) => setTimeout(resolve, 100));
}

/** The server's native field as a script finds it, with what people entered while it loaded. */
function served(id: string, date: string) {
	const input = document.createElement("input");
	input.type = "date";
	input.id = id;
	input.dataset.slot = "control";
	input.value = date;
	document.body.prepend(input);
	return input;
}
async function mountOver(early: Record<string, string>, props: DatePickerCaseProps) {
	const fields = Object.entries(early).map(([id, date]) => served(id, date));
	// Headless, since a label would point at the first of two fields with one id.
	const view = await mountCase(DatePickerCase, { props: { scenario: "headless", ...props } });
	fields.forEach((field) => field.remove());
	await frames();
	return view;
}

describeTargets("date-picker/date-picker", () => {
	for (const scenario of [
		"empty",
		"date",
		"range",
		"headless",
		"field",
		"custom",
		"persian",
		"readonly",
		"disabled",
	] as const) {
		it(
			`date-picker/deterministic-dom: renders ${scenario} the same on every target that runs in the page`,
			interactive,
			async () => {
				const view = await mountScenario(DatePickerCase, scenario);
				await frames();
				await view.expectParity(scenario);
				await expect(view.container).toHaveNoAxeViolations();
			},
		);
	}

	// Typing.

	for (const scenario of ["default", "headless"] as const) {
		it(`date-picker/typing-works: takes a typed date, ${scenario}`, interactive, async () => {
			await mount({ scenario });
			await enter(start(), "12/31/2026");
			expect(value()).toBe("2026-12-31");
			expect(start().value).toBe("12/31/2026");
			expect(message()).toBe("Thursday, December 31, 2026");
			expect(isOpen()).toBe(false);
		});
	}

	it(
		"date-picker/says-format: shows an example under the field, and never as a placeholder",
		interactive,
		async () => {
			await mount();
			expect(message()).toBe(EXAMPLE);
			expect(start().hasAttribute("placeholder")).toBe(false);
		},
	);

	for (const [locale, text, date] of [
		["en-US", "3/4/2026", "2026-03-04"],
		["en-GB", "3/4/2026", "2026-04-03"],
		["de-DE", "3.4.2026", "2026-04-03"],
		["ko-KR", "2026. 3. 4.", "2026-03-04"],
		["fa-IR", "۱۴۰۵/۱۰/۲", "2026-12-23"],
		["fa-IR", "1405/10/2", "2026-12-23"],
		["th-TH", "31/12/2569", "2026-12-31"],
	] as const) {
		it(
			`date-picker/locale-order: in ${locale}, reads ${text} as ${date}`,
			interactive,
			async () => {
				await mount({ locale });
				await paste(start(), text);
				expect([value(), sent()]).toEqual([date, date]);
				expect(isMarked(start())).toBe(false);
			},
		);
	}

	it(
		"date-picker/forgiving-formats: reads any separator, month names, short years and YYYY-MM-DD",
		interactive,
		async () => {
			await mount();
			for (const text of [
				"12-31-2026",
				"12 31 26",
				"12312026",
				"Dec 31, 2026",
				"31 december 2026",
				"2026-12-31",
			]) {
				await enter(start(), text);
				expect([start().value, value()], text).toEqual(["12/31/2026", "2026-12-31"]);
			}
		},
	);

	for (const [locale, text, error] of [
		["en-US", "2/30/2026", NOT_A_DATE],
		["en-GB", "30/2/2026", "Enter a real date, like 31/12/2026"],
		["de-DE", "30.2.2026", "Enter a real date, like 31.12.2026"],
		["en-US", "31/12/2026", NOT_A_DATE],
		["en-US", "tomorrow", NOT_A_DATE],
	] as const) {
		it(
			`date-picker/never-guesses: in ${locale}, ${text} is an error, and its text stays`,
			interactive,
			async () => {
				await mount({ locale, start: "2026-12-01" });
				await enter(start(), text);
				expect([start().value, value(), message(), sent()]).toEqual([text, "none", error, ""]);
			},
		);
	}

	it(
		"date-picker/leaves-text-alone: changes nothing while people type, and never moves focus",
		interactive,
		async () => {
			await mount({ range: true });
			start().focus();
			let typed = "";
			for (const key of "1-2-2027") {
				await keys(key);
				typed += key;
				expect(start().value).toBe(typed);
				expect(document.activeElement).toBe(start());
			}
		},
	);

	it(
		"date-picker/validate-late: shows an error once people leave, and takes it away once it's right",
		interactive,
		async () => {
			await mount();
			await retype(start(), "13/1/2026");
			expect(isMarked(start())).toBe(false);
			await keys("{Tab}");
			expect(isMarked(start())).toBe(true);
			// The same text again fires no change, and it's as wrong as it was.
			await retype(start(), "");
			expect(isMarked(start())).toBe(false);
			await keys("13/1/2026");
			await keys("{Tab}");
			expect([isMarked(start()), message()]).toEqual([true, NOT_A_DATE]);
			// It's still wrong on the next key, so it still says so.
			start().focus();
			await keys("{End}{Backspace}");
			expect(isMarked(start())).toBe(true);
			await retype(start(), "12/1/2026");
			expect([isMarked(start()), message()]).toEqual([false, EXAMPLE]);
		},
	);

	it(
		"date-picker/validate-late: leaving one end never marks the one people are typing",
		interactive,
		async () => {
			await mount({ range: true });
			await enter(start(), "12/28/2026");
			await retype(end(), "12/2/2026");
			expect([isMarked(end()), message()]).toEqual([false, "Monday, December 28, 2026"]);
			await keys("{Tab}");
			expect([isMarked(start()), isMarked(end()), message()]).toEqual([false, true, END_FIRST]);
		},
	);

	it(
		"date-picker/validate-late: typing the start never marks the end that's right alone",
		interactive,
		async () => {
			await mount({ range: true });
			await enter(start(), "12/20/2026");
			await enter(end(), "12/24/2026");
			await retype(start(), "12/28/2026");
			expect(isMarked(end())).toBe(false);
			await keys("{Tab}");
			expect([isMarked(end()), message()]).toEqual([true, END_FIRST]);
		},
	);

	for (const missing of ["start", "end"] as const) {
		it(
			`date-picker/validate-late: once a missing ${missing} is given, typing another shows no error until the next check`,
			interactive,
			async () => {
				await mount({ range: true });
				const [given, wanted] = missing === "end" ? [start, end] : [end, start];
				await enter(given(), "12/28/2026");
				form().checkValidity();
				await frames();
				expect(isMarked(wanted())).toBe(true);
				await enter(wanted(), "12/28/2026");
				expect(isMarked(wanted())).toBe(false);
				await retype(wanted(), "");
				expect(isMarked(wanted())).toBe(false);
				form().checkValidity();
				await frames();
				expect(isMarked(wanted())).toBe(true);
			},
		);
	}

	it(
		"date-picker/reads-back: says the date in words, one end of a range, then both",
		interactive,
		async () => {
			await mount({ range: true });
			await enter(start(), "12/28/2026");
			expect(message()).toBe("Monday, December 28, 2026");
			await enter(end(), "12/31/2026");
			expect(message()).toMatch(/^December 28 – 31, 2026$/);
		},
	);

	// Limits.

	it("date-picker/error-text: says the limit or the reason", interactive, async () => {
		await mount({ min: "2026-12-10", max: "2027-01-10", unavailable: CLOSED });
		for (const [text, error] of [
			["12/1/2026", "Enter 12/10/2026 or later"],
			["1/20/2027", "Enter 1/10/2027 or earlier"],
			["12/27/2026", "Closed on Sundays"],
			["12/25/2026", "Closed for Christmas"],
		] as const) {
			await enter(start(), text);
			expect([message(), value()], text).toEqual([error, "none"]);
		}
	});

	it("date-picker/error-look: an error is in words, beside its color", interactive, async () => {
		await mount();
		await enter(start(), "nope");
		expect(line().hasAttribute("data-error")).toBe(true);
		expect(message()).toBe(NOT_A_DATE);
	});

	it("date-picker/same-limits: refuses the days the calendar does", interactive, async () => {
		await mount({ min: "2026-12-22", max: "2026-12-29", unavailable: CLOSED });
		await open();
		const dates = [
			"2026-12-21",
			"2026-12-22",
			"2026-12-25",
			"2026-12-27",
			"2026-12-29",
			"2026-12-30",
		];
		const refused = dates.filter((date) => day(date).getAttribute("aria-disabled") === "true");
		expect(refused).toEqual(["2026-12-21", "2026-12-25", "2026-12-27", "2026-12-30"]);
		await keys("{Escape}");
		await closed();
		for (const date of dates) {
			await enter(start(), date);
			expect(value(), date).toBe(refused.includes(date) ? "none" : date);
		}
	});

	it(
		"date-picker/same-limits: a range can't run over a closed day, unless acrossUnavailable lets it",
		interactive,
		async () => {
			await mount({ range: true, unavailable: CLOSED, lateAcross: true });
			await enter(start(), "12/24/2026");
			await enter(end(), "12/26/2026");
			expect([message(), value(), isMarked(end())]).toEqual([
				"Some of these dates are unavailable",
				"none",
				true,
			]);
			await app("late");
			expect(isMarked(end())).toBe(false);
		},
	);

	it("date-picker/same-limits: checks a range of centuries at once", interactive, async () => {
		await mount({ range: true, unavailable: CLOSED });
		await enter(start(), "1/1/1000");
		const began = performance.now();
		await enter(end(), "1/1/9000");
		expect(performance.now() - began).toBeLessThan(1500);
		expect(message()).toBe("Some of these dates are unavailable");
	});

	it(
		"date-picker/same-limits: a limit that changes while the page is open counts at once",
		interactive,
		async () => {
			await mount({ start: TODAY, lateMax: "2026-12-10" });
			expect(start().validity.valid).toBe(true);
			await app("late");
			expect(message()).toBe("Enter 12/10/2026 or earlier");
			expect(start().validationMessage).toBe("Enter 12/10/2026 or earlier");
		},
	);

	// The calendar.

	it(
		"date-picker/opens-by-button: opens on the button, and never on focus or typing",
		interactive,
		async () => {
			await mount();
			await click(start());
			await keys("12/3{ArrowDown}");
			expect(isOpen()).toBe(false);
			await click(button());
			await expect.poll(isOpen).toBe(true);
		},
	);

	for (const [what, props, date] of [
		["the picked day", { start: "2027-02-03" }, "2027-02-03"],
		["today, with no date", {}, TODAY],
		[
			"the start of a range",
			{ range: true, startRange: { start: "2027-02-03", end: "2027-02-05" } },
			"2027-02-03",
		],
		["a day the page set past a limit", { start: "2026-12-24", max: "2026-12-10" }, "2026-12-24"],
	] as const) {
		it(`date-picker/opens-on-day: puts focus on ${what}`, interactive, async () => {
			await mount(props);
			await open();
			expect(focusedDate()).toBe(date);
		});
	}

	it(
		"date-picker/opens-on-day: opens on the date just typed, and never on a refused one",
		interactive,
		async () => {
			await mount({ max: "2027-06-15" });
			await enter(start(), "3/4/2027");
			await open();
			expect(focusedDate()).toBe("2027-03-04");
			await keys("{Escape}");
			await closed();
			await enter(start(), "1/5/2050");
			await open();
			expect(focusedDate()).toBe(TODAY);
		},
	);

	it(
		"date-picker/opens-on-day: a range opens on the month of the one end that's right",
		interactive,
		async () => {
			await mount({ range: true, max: "2027-06-30" });
			await enter(start(), "1/5/2050");
			await enter(end(), "3/15/2027");
			await open();
			expect(day("2027-03-15")).not.toBeNull();
			// Months people turned to don't stay for the next time.
			await keys("{PageDown}");
			await keys("{Escape}");
			await closed();
			await open();
			expect(day("2027-03-15")).not.toBeNull();
		},
	);

	for (const scenario of ["default", "headless"] as const) {
		for (const [what, startRange] of [
			["only a start", { start: "2027-02-10", end: "" }],
			["only an end", { start: "", end: "2027-02-10" }],
			["an end before its start", { start: "2027-02-10", end: "2027-02-05" }],
		] as const) {
			it(
				`date-picker/opens-on-day: a range the page starts with ${what} opens on its month, ${scenario}`,
				interactive,
				async () => {
					await mount({ scenario, range: true, startRange });
					await open();
					expect(focusedDate()).toMatch(/^2027-02/);
				},
			);
		}
	}

	it(
		"date-picker/closes-on-pick: closes on a picked day, and on the one that's already picked",
		interactive,
		async () => {
			await mount();
			await open();
			await keys("{ArrowRight}{ArrowRight}");
			await keys("{Enter}");
			await closed();
			expect([start().value, sent()]).toEqual(["12/25/2026", "2026-12-25"]);
			await open();
			expect(focusedDate()).toBe("2026-12-25");
			await keys("{Enter}");
			await closed();
			expect(changes()).toBe("2026-12-25");
		},
	);

	for (const scenario of ["default", "headless"] as const) {
		it(
			`date-picker/composes: the calendar shows what the page asks for, ${scenario}`,
			interactive,
			async () => {
				await mount({
					scenario,
					range: true,
					firstDay: 3,
					months: 2,
					caption: "select",
					locale: "de-DE",
					min: "2026-12-02",
					max: "2027-01-20",
					unavailable: CLOSED,
					labels: { open: "Datum wählen", previous: "Voriger Monat", month: "Monat" },
				});
				await open();
				const calendar = popup().querySelector('[role="group"]')!;
				expect([calendar.getAttribute("aria-label"), calendar.getAttribute("lang")]).toEqual([
					"Datum wählen",
					"de-DE",
				]);
				expect(calendar.querySelector('[data-slot="weekday"]')!.textContent.trim()).toBe("Mi");
				expect(calendar.querySelectorAll('[data-slot="grid"]')).toHaveLength(2);
				expect(
					calendar.querySelector('[data-slot="month-select"]')!.getAttribute("aria-label"),
				).toBe("Monat");
				expect(calendar.querySelector('[data-slot="previous"]')!.getAttribute("aria-label")).toBe(
					"Voriger Monat",
				);
				expect(
					popup().querySelector('[aria-current="date"] [data-date="2026-12-23"]'),
				).not.toBeNull();
				for (const date of ["2026-12-01", "2026-12-25", "2027-01-21"]) {
					expect([date, day(date).getAttribute("aria-disabled")]).toEqual([date, "true"]);
				}
				expect(day("2026-12-02").hasAttribute("aria-disabled")).toBe(false);
			},
		);

		it(
			`date-picker/same-limits: a range is picked over closed days as it's typed, with acrossUnavailable, ${scenario}`,
			interactive,
			async () => {
				await mount({ scenario, range: true, unavailable: CLOSED, acrossUnavailable: true });
				await open();
				await click(day("2026-12-24"));
				await click(day("2026-12-28"));
				await closed();
				expect(value()).toBe("2026-12-24/2026-12-28");
			},
		);

		for (const [size, calendar] of [
			["xs", "sm"],
			["sm", "sm"],
			["md", "md"],
			["lg", "lg"],
			["xl", "lg"],
		] as const) {
			it(
				`date-picker/data-attributes: at ${size}, the calendar is ${calendar}, ${scenario}`,
				interactive,
				async () => {
					await mount({ scenario, size });
					expect(popup().querySelector<HTMLElement>('[role="group"]')!.dataset.size).toBe(calendar);
				},
			);
		}
	}

	it("date-picker/closes-on-pick: a range closes on its second press", interactive, async () => {
		await mount({ range: true });
		await open();
		await click(day("2026-12-28"));
		expect(isOpen()).toBe(true);
		await click(day("2026-12-31"));
		await closed();
		expect([start().value, end().value]).toEqual(["12/28/2026", "12/31/2026"]);
		expect(changes()).toBe("2026-12-28/2026-12-31");
		expect(document.activeElement).toBe(button());
	});

	it(
		"date-picker/closes-on-pick: drawn late, a range stays open after its first press",
		interactive,
		async () => {
			await mount({ range: true });
			await open();
			await pressBeforeDrawing("2026-12-30");
			expect(isOpen()).toBe(true);
			// The first day is still held, so one more press is a whole range.
			await click(day("2026-12-31"));
			await closed();
			expect(value()).toBe("2026-12-30/2026-12-31");
		},
	);

	it(
		"date-picker/closes-on-pick: drawn late, a range closes on its second press",
		interactive,
		async () => {
			await mount({ range: true });
			await open();
			await click(day("2026-12-30"));
			await pressBeforeDrawing("2026-12-31");
			await closed();
			expect(value()).toBe("2026-12-30/2026-12-31");
			expect(document.activeElement).toBe(button());
		},
	);

	for (const range of [false, true]) {
		it(
			`date-picker/returns-focus: focus is on the button after a pick, Escape and Close, with ${range ? "a range" : "a date"}`,
			interactive,
			async () => {
				await mount({ range });
				await open();
				await click(day("2026-12-30"));
				if (range) {
					await click(day("2026-12-31"));
				}
				await closed();
				expect(document.activeElement).toBe(button());
				await open();
				await keys("{Escape}");
				await closed();
				expect(document.activeElement).toBe(button());
				await open();
				await click(popup().querySelector<HTMLElement>('[data-slot="close"]')!);
				await closed();
				expect(document.activeElement).toBe(button());
			},
		);
	}

	// Safari doesn't focus a button on a press, and neither does click() here.
	it("date-picker/returns-focus: the button takes focus on a press", interactive, async () => {
		await mount();
		button().click();
		expect(document.activeElement).toBe(button());
	});

	it(
		"date-picker/outside-press: a press outside closes it, and leaves focus there",
		interactive,
		async () => {
			await mount();
			await open();
			await click(start());
			await closed();
			expect(document.activeElement).toBe(start());
		},
	);

	it(
		"date-picker/unavailable-stays-open: pressing a closed day keeps it open, with its reason",
		interactive,
		async () => {
			await mount({ unavailable: CLOSED });
			await open();
			await click(day("2026-12-25"));
			expect(isOpen()).toBe(true);
			expect(popup().textContent).toContain("Closed for Christmas");
			expect(value()).toBe("none");
		},
	);

	// A range.

	it(
		"date-picker/range-labels: each end has an input with a visible label",
		interactive,
		async () => {
			await mount({ range: true });
			for (const [input, label] of [
				[start(), "Start date"],
				[end(), "End date"],
			] as const) {
				expect(input.labels![0]!.textContent.trim()).toBe(label);
				expect(input.labels![0]!.getBoundingClientRect().height).toBeGreaterThan(0);
			}
		},
	);

	for (const last of ["start", "end"] as const) {
		it(
			`date-picker/range-order: an end before its start is wrong on the end, with the ${last} left last`,
			interactive,
			async () => {
				await mount({ range: true });
				const enterStart = () => enter(start(), "12/31/2026");
				const enterEnd = () => enter(end(), "12/28/2026");
				for (const step of last === "end" ? [enterStart, enterEnd] : [enterEnd, enterStart]) {
					await step();
				}
				expect([message(), isMarked(start()), isMarked(end())]).toEqual([END_FIRST, false, true]);
				expect([start().value, end().value, value()]).toEqual(["12/31/2026", "12/28/2026", "none"]);
			},
		);
	}

	for (const missing of ["start", "end"] as const) {
		it(
			`date-picker/range-missing: stops the form, and says the ${missing} is missing once it's checked`,
			interactive,
			async () => {
				await mount({ range: true });
				const [given, wanted] = missing === "end" ? [start(), end()] : [end(), start()];
				await enter(given, "12/28/2026");
				expect(form().matches(":invalid")).toBe(true);
				expect(message()).toBe("Monday, December 28, 2026");
				expect(form().checkValidity()).toBe(false);
				await frames();
				expect(message()).toBe(missing === "end" ? "Enter an end date" : "Enter a start date");
				expect([isMarked(given), isMarked(wanted)]).toEqual([false, true]);
			},
		);
	}

	it(
		"date-picker/range-abandoned: a calendar closed halfway changes nothing, and starts fresh",
		interactive,
		async () => {
			await mount({ range: true });
			await open();
			await click(day("2026-12-28"));
			await keys("{Escape}");
			await closed();
			expect([changes(), start().value]).toEqual(["", ""]);
			await open();
			expect(popup().querySelector("[data-picking]")).toBeNull();
			expect(focusedDate()).toBe(TODAY);
		},
	);

	// Language.

	it(
		"date-picker/language: the line has its language, and labels are the page's",
		interactive,
		async () => {
			await mount({
				locale: "de-DE",
				labels: { example: "Zum Beispiel {date}", open: "Datum wählen" },
			});
			expect(line().lang).toBe("de-DE");
			expect(message()).toBe("Zum Beispiel 31.12.2026");
			expect(button().getAttribute("aria-label")).toBe("Datum wählen");
		},
	);

	it("date-picker/language: a new locale writes the same date again", interactive, async () => {
		await mount({ start: "2026-12-05", lateLocale: "en-GB" });
		await app("late");
		expect([start().value, value(), changes()]).toEqual(["05/12/2026", "2026-12-05", ""]);
		expect(message()).toMatch(/^Saturday,? 5 December 2026$/);
		expect(start().validationMessage).toBe("");
	});

	it(
		"date-picker/language: a new locale keeps a refused date's day, and text that isn't a date",
		interactive,
		async () => {
			await mount({ range: true, max: "2026-12-10", lateLocale: "en-GB" });
			await enter(start(), "12/11/2026");
			await enter(end(), "soon");
			await app("late");
			expect([start().value, end().value]).toEqual(["11/12/2026", "soon"]);
			expect(message()).toBe("Enter 10/12/2026 or earlier");
		},
	);

	// Before the script. On Astro there's never one, so this is all people get there.

	it("date-picker/before-script: is a native date field that its form sends, where no script runs", async () => {
		await mount({ start: TODAY, min: "2026-12-01", max: "2026-12-31", required: true });
		if (start().type !== "date") {
			// The six targets that run one have taken over by now, so `ssr.*.html` holds theirs.
			expect(sent()).toBe(TODAY);
			return;
		}
		expect([start().min, start().max, start().required]).toEqual([
			"2026-12-01",
			"2026-12-31",
			true,
		]);
		expect(button()).toBeNull();
		expect(popup()).toBeNull();
		expect(message()).toBe("");
		expect(sent()).toBe(TODAY);
		start().focus();
		await userEvent.fill(start(), "2026-12-24");
		expect(sent()).toBe("2026-12-24");
		await userEvent.fill(start(), "2027-01-05");
		expect(form().checkValidity()).toBe(false);
	});

	it("date-picker/before-script: a range sends both ends under one name", async () => {
		await mount({ range: true, startRange: { start: "2026-12-23", end: "2026-12-24" } });
		expect(sent()).toBe("2026-12-23 2026-12-24");
	});

	for (const first of ["", TODAY]) {
		it(
			`date-picker/keeps-early-date: a date entered before the script becomes the value, over ${first || "none"}`,
			interactive,
			async () => {
				await mountOver({ date: "2027-05-01" }, { start: first });
				expect([start().type, start().value, message(), sent()]).toEqual([
					"text",
					"5/1/2027",
					"Saturday, May 1, 2027",
					"2027-05-01",
				]);
				expect(changes()).toBe("2027-05-01");
			},
		);
	}

	it("date-picker/keeps-early-date: keeps both ends of a range", interactive, async () => {
		await mountOver({ date: "2027-05-01", "date-end": "2027-05-04" }, { range: true });
		expect([sent(), changes()]).toEqual(["2027-05-01 2027-05-04", "2027-05-01/2027-05-04"]);
	});

	it(
		"date-picker/keeps-early-date: one that's refused stays, with its error",
		interactive,
		async () => {
			await mountOver({ date: "2027-05-01" }, { start: TODAY, max: "2027-01-31" });
			expect([start().value, message(), sent()]).toEqual([
				"5/1/2027",
				"Enter 1/31/2027 or earlier",
				"",
			]);
			expect(start().validity.valid).toBe(false);
		},
	);

	it(
		"date-picker/keeps-early-date: a cleared field stays empty, and an untouched one says nothing",
		interactive,
		async () => {
			const view = await mountOver({ date: "" }, { start: TODAY });
			expect([start().value, sent(), changes()]).toEqual(["", "", "none"]);
			await view.unmount();
			await mountOver({ date: TODAY }, { start: TODAY });
			expect([start().value, changes()]).toEqual(["12/23/2026", ""]);
		},
	);

	// Its value and its form.

	it("date-picker/iso-dates: every date in and out is YYYY-MM-DD", interactive, async () => {
		await mount({ locale: "de-DE", min: "2026-12-01", start: "2026-12-24" });
		expect(start().value).toBe("24.12.2026");
		await enter(start(), "31.12.2026");
		expect([changes(), sent()]).toEqual(["2026-12-31", "2026-12-31"]);
	});

	it(
		"date-picker/controllable: reports each change once, and is empty while the text isn't a date",
		interactive,
		async () => {
			await mount({ start: "2026-12-24" });
			await enter(start(), "12/31/2026");
			await enter(start(), "Dec 31 2026");
			await enter(start(), "nope");
			await enter(start(), "nope again");
			expect(changes()).toBe("2026-12-31 none");
			await app("preset");
			expect([start().value, message(), isMarked(start())]).toEqual([
				"1/2/2027",
				"Saturday, January 2, 2027",
				false,
			]);
			expect(changes()).toBe("2026-12-31 none 2027-01-02");
		},
	);

	it(
		"date-picker/controllable: a pick the page turns down isn't in the calendar",
		interactive,
		async () => {
			await mount({ start: "2026-12-23", refused: "2026-12-24" });
			await open();
			await click(day("2026-12-24"));
			await closed();
			await expect.poll(value).toBe("2026-12-23");
			await open();
			expect(focusedDate()).toBe("2026-12-23");
		},
	);

	it("date-picker/controllable: works unbound", interactive, async () => {
		await mount({ scenario: "unbound" });
		await enter(start(), "12/31/2026");
		expect([message(), sent()]).toEqual(["Thursday, December 31, 2026", "2026-12-31"]);
	});

	it(
		"date-picker/controllable: a value past a limit stays, with its error at once",
		interactive,
		async () => {
			await mount({ start: "2026-12-24", max: "2026-12-10" });
			expect([start().value, message(), sent()]).toEqual([
				"12/24/2026",
				"Enter 12/10/2026 or earlier",
				"2026-12-24",
			]);
			expect([isMarked(start()), start().validity.valid, changes()]).toEqual([true, false, ""]);
		},
	);

	it(
		"date-picker/controllable: shows an end the page changes, in a range people typed too",
		interactive,
		async () => {
			await mount({ range: true });
			await enter(start(), "12/24/2026");
			await enter(end(), "12/26/2026");
			await app("move");
			expect([start().value, sent()]).toEqual(["12/20/2026", "2026-12-20 2026-12-26"]);
		},
	);

	it(
		"date-picker/controllable: a preset set while the calendar is halfway through a range wins",
		interactive,
		async () => {
			await mount({ range: true });
			await open();
			await click(day("2026-12-28"));
			find("#preset").click();
			await frames();
			expect([start().value, end().value]).toEqual(["1/4/2027", "1/8/2027"]);
			expect(sent()).toBe("2027-01-04 2027-01-08");
		},
	);

	for (const locale of ["en-US", "de-DE", "fa-IR", "ar-EG"]) {
		it(`date-picker/submits-iso: sends YYYY-MM-DD in ${locale}`, interactive, async () => {
			await mount({ locale, start: "2026-12-31" });
			expect(sent()).toBe("2026-12-31");
		});
	}

	// The browser types the last digit. Then the change and the submit come in one task, as with a fast
	// Enter, before any framework draws.
	it(
		"date-picker/submits-iso: sends the date when Enter follows the last digit at once",
		interactive,
		async () => {
			await mount();
			const submitted: Array<string> = [];
			form().addEventListener("submit", (event) => {
				event.preventDefault();
				submitted.push(sent());
			});
			await retype(start(), "12/30/202");
			expect(start().validity.valid).toBe(false);
			document.execCommand("insertText", false, "6");
			start().dispatchEvent(new Event("change", { bubbles: true }));
			find("#send").click();
			expect(submitted).toEqual(["2026-12-30"]);
			// And the other way round: a good date made bad doesn't go.
			await frames();
			start().select();
			document.execCommand("insertText", false, "2/30/2026");
			start().dispatchEvent(new Event("change", { bubbles: true }));
			find("#send").click();
			expect(submitted).toEqual(["2026-12-30"]);
		},
	);

	it("date-picker/submits-iso: real Enter keys send the date", interactive, async () => {
		await mount();
		const submitted: Array<string> = [];
		form().addEventListener("submit", (event) => {
			event.preventDefault();
			submitted.push(sent());
		});
		start().focus();
		await userEvent.keyboard("12/30/2026{Enter}");
		await frames();
		expect(submitted).toEqual(["2026-12-30"]);
	});

	it(
		"date-picker/submits-iso: never sends the old date once the text is another",
		interactive,
		async () => {
			await mount({ start: "2026-12-24" });
			start().focus();
			await keys("{End}{Backspace}");
			expect(sent()).not.toBe("2026-12-24");
		},
	);

	it("date-picker/submits-iso: read-only sends, and disabled doesn't", interactive, async () => {
		const range = { start: "2026-12-28", end: "2026-12-31" };
		const view = await mount({ range: true, startRange: range, lateReadonly: true });
		await app("late");
		expect(button()).toBeNull();
		expect(sent()).toBe("2026-12-28 2026-12-31");
		await view.unmount();
		await mount({ range: true, startRange: range, lateDisabled: true });
		await app("late");
		expect(button().disabled).toBe(true);
		expect(sent()).toBe("");
	});

	it(
		"date-picker/submits-iso: sends its dates to the form it names, from outside it",
		interactive,
		async () => {
			await mount({
				scenario: "outside",
				range: true,
				startRange: { start: "2026-12-28", end: "2026-12-31" },
			});
			expect(sent()).toBe("2026-12-28 2026-12-31");
		},
	);

	it("date-picker/same-date: the same date is typed, picked and sent", interactive, async () => {
		await mount();
		await enter(start(), "12/31/2026");
		expect([value(), sent()]).toEqual(["2026-12-31", "2026-12-31"]);
		await enter(start(), "");
		expect(value()).toBe("none");
		await open();
		await click(day("2026-12-31"));
		await closed();
		expect([value(), sent()]).toEqual(["2026-12-31", "2026-12-31"]);
	});

	it("date-picker/form-reset: a reset brings back the first value", interactive, async () => {
		await mount({ start: "2026-12-24" });
		await enter(start(), "12/31/2026");
		form().reset();
		await expect.poll(() => start().value).toBe("12/24/2026");
		await frames();
		expect([value(), sent(), changes()]).toEqual([
			"2026-12-24",
			"2026-12-24",
			"2026-12-31 2026-12-24",
		]);
	});

	it(
		"date-picker/form-reset: clears refused text and its error, with a value that never changed",
		interactive,
		async () => {
			await mount();
			await enter(start(), "nope");
			form().reset();
			await expect.poll(message).toBe(EXAMPLE);
			expect([start().value, start().validity.valid, isMarked(start())]).toEqual(["", true, false]);
		},
	);

	it(
		"date-picker/form-reset: keeps the first value when nothing changed, and says nothing",
		interactive,
		async () => {
			await mount({ start: "2026-12-24" });
			form().reset();
			await frames();
			await frames();
			expect([start().value, sent(), changes()]).toEqual(["12/24/2026", "2026-12-24", ""]);
		},
	);

	it(
		"date-picker/form-reset: brings back a range whose start the page changed, each time",
		interactive,
		async () => {
			await mount({ range: true, startRange: { start: "2026-12-24", end: "2026-12-26" } });
			for (let turn = 0; turn < 2; turn++) {
				await app("move");
				expect(sent()).toBe("2026-12-20 2026-12-26");
				form().reset();
				await expect.poll(value).toBe("2026-12-24/2026-12-26");
				await frames();
				expect(sent()).toBe("2026-12-24 2026-12-26");
			}
		},
	);

	it(
		"date-picker/form-reset: another form's reset changes nothing, and neither does one the page stops",
		interactive,
		async () => {
			await mount({ start: "2026-12-24" });
			await enter(start(), "12/31/2026");
			find<HTMLFormElement>("#other").reset();
			await frames();
			await frames();
			expect(value()).toBe("2026-12-31");
			form().addEventListener("reset", (event) => event.preventDefault());
			form().reset();
			await frames();
			await frames();
			expect([value(), start().value]).toEqual(["2026-12-31", "12/31/2026"]);
		},
	);

	it(
		"date-picker/native-validity: an error is the input's own, and stops the form",
		interactive,
		async () => {
			await mount({ max: "2026-12-10" });
			await enter(start(), "12/24/2026");
			expect(start().validationMessage).toBe("Enter 12/10/2026 or earlier");
			expect(form().checkValidity()).toBe(false);
			await enter(start(), "12/9/2026");
			expect(form().checkValidity()).toBe(true);
		},
	);

	it(
		"date-picker/native-validity: stops an empty required field, and never a read-only one",
		interactive,
		async () => {
			const view = await mount({ required: true });
			expect(form().checkValidity()).toBe(false);
			await view.unmount();
			await mount({ readonly: true, max: "2026-12-10", start: "2026-12-24" });
			expect(form().checkValidity()).toBe(true);
			expect([message(), isMarked(start())]).toEqual(["Thursday, December 24, 2026", false]);
		},
	);

	// Its markup.

	it(
		"date-picker/works-in-field: a Field names it, describes it and marks it",
		interactive,
		async () => {
			const view = await mount({ scenario: "field", error: "Pick another day", required: true });
			await expect
				.element(view.getByRole("textbox", { name: "Delivery date" }))
				.toHaveAccessibleDescription(`We deliver by noon. Pick another day ${EXAMPLE}`);
			expect([isMarked(start()), start().required]).toEqual([true, true]);
		},
	);

	it(
		"date-picker/root-attributes: classes and attributes land on the root, and id on the first input",
		interactive,
		async () => {
			await mount({ scenario: "custom" });
			expect(root().classList.contains("mine")).toBe(true);
			expect(root().classList.contains("date-picker")).toBe(true);
			expect([root().dataset.testid, root().title, root().id]).toEqual(["root", "Hi", ""]);
			expect(start().tagName).toBe("INPUT");
			expect(button().querySelector(".own")).not.toBeNull();
		},
	);

	it(
		"date-picker/dev-warnings: warns about a missing name, bad dates and the wrong shape",
		interactive,
		async () => {
			allowConsole(
				/^\[I(?:DatePicker|Calendar)\] /,
				"each makes the mistakes that it and its Calendar warn about",
			);
			const said = () =>
				capturedConsole()
					.map((entry) => JSON.stringify(entry))
					.filter((text) => text.includes("[IDatePicker]"));
			const first = await mount({ scenario: "wrong", start: "12/31/2026", min: "2026-02-30" });
			const one = said().join("\n");
			expect(one).toContain("has no name. Give it a <label for>");
			expect(one).toContain("can't read min=");
			expect(one).toContain("can't read its value");
			await first.unmount();
			await mount({
				scenario: "wrong",
				range: true,
				start: "2026-12-31",
				min: "2027-01-01",
				max: "2026-01-01",
			});
			const both = said().join("\n");
			expect(both).toContain("has no name for its two dates");
			expect(both).toContain("has a min, 2027-01-01, after its max, 2026-01-01");
			expect(both).toContain("Pass { start, end }");
		},
	);

	for (const scenario of ["default", "headless"] as const) {
		// The harness fails a test that warns.
		it(
			`date-picker/dev-warnings: says nothing about an empty range, ${scenario}`,
			interactive,
			async () => {
				await mount({ scenario, range: true, startRange: { start: "", end: "" } });
				await open();
				expect(message()).toBe(EXAMPLE);
			},
		);
	}

	it("date-picker/text-input: each date is one native text input", interactive, async () => {
		const view = await mount({ range: true });
		for (const input of [start(), end()]) {
			expect([input.type, input.hasAttribute("role")]).toEqual(["text", false]);
		}
		expect(view.getByRole("combobox").elements()).toEqual([]);
		expect(view.getByRole("spinbutton").elements()).toEqual([]);
	});

	it(
		"date-picker/named: an input takes its label, and a range is a named group",
		interactive,
		async () => {
			const date = await mount();
			await expect
				.element(date.getByRole("textbox", { name: "Delivery date" }))
				.toBeInTheDocument();
			await date.unmount();
			const range = await mount({ range: true });
			await expect
				.element(
					range
						.getByRole("group", { name: "Delivery date" })
						.getByRole("textbox", { name: "Start date" }),
				)
				.toBeInTheDocument();
		},
	);

	it(
		"date-picker/described: the line comes after the page's own description, on each input",
		interactive,
		async () => {
			await mount({ range: true, describedby: "date-label" });
			for (const input of [start(), end()]) {
				expect(input.getAttribute("aria-describedby")).toBe("date-label date-message");
			}
		},
	);

	it(
		"date-picker/invalid-state: is on the end that's wrong, only while its error shows",
		interactive,
		async () => {
			await mount({ range: true });
			await enter(start(), "nope");
			expect([isMarked(start()), isMarked(end())]).toEqual([true, false]);
			await enter(start(), "12/28/2026");
			expect(isMarked(start())).toBe(false);
		},
	);

	it("date-picker/not-live: the line isn't a live region", async () => {
		await mount();
		expect([line().hasAttribute("aria-live"), line().hasAttribute("role")]).toEqual([false, false]);
	});

	it("date-picker/button-name: says what it does, then the date in full", interactive, async () => {
		await mount();
		expect(button().getAttribute("aria-label")).toBe("Choose date");
		await app("preset");
		expect(button().getAttribute("aria-label")).toBe("Change date, Saturday, January 2, 2027");
	});

	it(
		"date-picker/button-popup: is a native button after the inputs that says it opens a dialog",
		interactive,
		async () => {
			await mount({ range: true });
			expect([button().type, button().getAttribute("aria-haspopup")]).toEqual(["button", "dialog"]);
			expect(end().compareDocumentPosition(button())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
		},
	);

	it("date-picker/popup-named: the popup is a dialog with a name", interactive, async () => {
		const view = await mount();
		await open();
		await expect.element(view.getByRole("dialog", { name: "Choose date" })).toBeInTheDocument();
		await expect(view.container).toHaveNoAxeViolations();
	});

	it(
		"date-picker/deterministic-dom: typing or picking never replaces an input",
		interactive,
		async () => {
			await mount({ start: "2026-12-24" });
			const field = start();
			await enter(field, "12/31/2026");
			await open();
			await click(day("2026-12-30"));
			await closed();
			expect(start()).toBe(field);
			expect(field.value).toBe("12/30/2026");
		},
	);

	it(
		"date-picker/data-attributes: its parts have data-slot, and the root its size and range",
		interactive,
		async () => {
			await mount({ range: true, size: "xl" });
			expect([root().dataset.size, root().dataset.range]).toEqual(["xl", ""]);
			expect(popup().querySelector(".calendar")!.getAttribute("data-size")).toBe("lg");
			const slots = [
				"field",
				"name",
				"control",
				"separator",
				"name",
				"control",
				"toggle",
				"value",
				"value",
				"message",
			];
			const own = [...root().querySelectorAll<HTMLElement>("[data-slot]")].filter(
				(part) => !popup().contains(part),
			);
			expect(own.map((part) => part.dataset.slot)).toEqual(slots);
		},
	);
});
