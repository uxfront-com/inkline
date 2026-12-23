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

import type { DateRange, UnavailableDates } from "../../../src/components/calendar/types.ts";
import CalendarCase from "./CalendarCase.uf.tsx";
import type { CalendarCaseProps } from "./CalendarCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// Presses and focus need the days where the recipe puts them, and the test page loads no styles. Spec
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

const TODAY = "2026-12-21";
const SUNDAYS: UnavailableDates = { weekdays: [7], reason: "Closed on Sundays" };
const BOOKED: UnavailableDates = { start: "2026-12-12", reason: "Fully booked", booked: true };
const EARLY: DateRange = { start: "2026-12-01", end: "2026-12-03" };

/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

async function mount(props: CalendarCaseProps = {}) {
	const view = await mountCase(CalendarCase, { props: { today: TODAY, ...props } });
	await frames();
	return view;
}

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const root = () => find('.calendar[role="group"]');
const button = (date: string) => find(`[data-date="${date}"]`);
const cell = (date: string) => button(date).parentElement!;
const nameOf = (date: string) => button(date).getAttribute("aria-label");
const placeOf = (date: string) => cell(date).dataset.range;
const shownDates = () => all("[data-date]").map((day) => day.dataset.date);
const titles = () => all('[role="grid"]').map((grid) => grid.getAttribute("aria-label"));
const stops = () => all('[data-date][tabindex="0"]').map((day) => day.dataset.date);
const message = () => find('[data-slot="message"]').textContent.trim();
const output = (id: string) => find(`#${id}`).textContent.trim();
const focusedDate = () => (document.activeElement as HTMLElement | null)?.dataset?.date;
const previous = () => find('[data-slot="previous"]');
const next = () => find('[data-slot="next"]');
const select = (part: "month" | "year") =>
	find(`[data-slot="${part}-select"]`) as HTMLSelectElement;
const announced = () => all("[data-inkline-announcer] > div").map((node) => node.textContent);

/** Presses an element, an unavailable one too, which Playwright waits on otherwise. */
async function click(element: HTMLElement) {
	await userEvent.click(element, { force: true });
	await frames();
}
const press = (date: string) => click(button(date));
const app = (id: string) => click(find(`#${id}`));

/** Presses a key on a day, or on the one with focus, and expects focus on another. */
async function goes(from: string | undefined, key: string, to: string) {
	if (from) {
		button(from).focus();
		await frames();
	}
	await userEvent.keyboard(key);
	await expect.poll(focusedDate).toBe(to);
	await frames();
}

/** Whether the Calendar takes a key pressed on a day. One it leaves goes on to the page. */
const takes = (date: string, key: string, init: KeyboardEventInit = {}) =>
	!button(date).dispatchEvent(
		new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
	);

describeTargets("calendar/calendar", () => {
	for (const scenario of [
		"date",
		"range",
		"blocked",
		"heading",
		"custom",
		"looks",
		"persian",
		"arabic",
		"readonly",
		"disabled",
	] as const) {
		// On Astro, `__expected__/ssr.*.html` holds the markup: the script adds the live region and
		// disables the options.
		it(
			`renders ${scenario} the same on every target that runs in the page`,
			interactive,
			async () => {
				const view = await mountScenario(CalendarCase, scenario);
				await view.expectParity(scenario);
				await expect(view.container).toHaveNoAxeViolations();
			},
		);
	}

	it("has no axe violation, with no script either", async () => {
		const view = await mountScenario(CalendarCase, "blocked");
		await expect(view.container).toHaveNoAxeViolations();
	});

	// Roles, names and states.

	it("calendar/group-named: is a group, named by its label or by a heading", async () => {
		const labelled = await mount();
		await expect
			.element(labelled.getByRole("group", { name: "Delivery date" }))
			.toBeInTheDocument();
		await labelled.unmount();
		const view = await mount({ scenario: "heading" });
		await expect.element(view.getByRole("group", { name: "Check-in" })).toBeInTheDocument();
	});

	it("calendar/grid-named: names each grid by its month and year", async () => {
		const view = await mount({ months: 2 });
		for (const name of ["December 2026", "January 2027"]) {
			await expect.element(view.getByRole("grid", { name })).toBeInTheDocument();
		}
	});

	it("calendar/day-name: says the weekday and the date, then the states, then why it's unavailable", async () => {
		const view = await mount({ start: TODAY, unavailable: [SUNDAYS] });
		expect(nameOf("2026-12-23")).toBe("Wednesday, December 23, 2026");
		expect(nameOf(TODAY)).toBe("Monday, December 21, 2026, today, selected");
		expect(nameOf("2026-12-20")).toBe("Sunday, December 20, 2026. Closed on Sundays");
		expect(button(TODAY).textContent.trim()).toBe("21");
		await view.unmount();
		await mount({ range: true, startRange: { start: "2026-12-08", end: "2026-12-10" } });
		expect(["2026-12-08", "2026-12-09", "2026-12-10"].map(nameOf)).toEqual([
			"Tuesday, December 8, 2026, start of range",
			"Wednesday, December 9, 2026, in range",
			"Thursday, December 10, 2026, end of range",
		]);
	});

	it("calendar/weekdays-hidden: hides the weekday row, which every day's name has", async () => {
		await mount();
		expect(find("thead").getAttribute("aria-hidden")).toBe("true");
		expect(all("th").map((head) => head.textContent.trim())).toEqual([
			"Sun",
			"Mon",
			"Tue",
			"Wed",
			"Thu",
			"Fri",
			"Sat",
		]);
	});

	it("calendar/selected-state: gives every day's cell aria-selected, and a range's grid aria-multiselectable", async () => {
		const view = await mount({ start: "2026-12-23" });
		expect(all("td[aria-selected]")).toHaveLength(31);
		expect(all('[aria-selected="true"]')).toEqual([cell("2026-12-23")]);
		expect(find('[role="grid"]').hasAttribute("aria-multiselectable")).toBe(false);
		await view.unmount();
		await mount({ range: true, startRange: { start: "2026-12-23", end: "2026-12-25" } });
		expect(all('[aria-selected="true"]')).toHaveLength(3);
		expect(find('[role="grid"]').getAttribute("aria-multiselectable")).toBe("true");
	});

	it("calendar/today-state: marks today's cell alone with aria-current", async () => {
		await mount();
		expect(all('[role="group"] [aria-current]')).toEqual([cell(TODAY)]);
		expect(cell(TODAY).getAttribute("aria-current")).toBe("date");
	});

	it("calendar/data-attributes: puts the state in attributes", interactive, async () => {
		await mount({ range: true, startRange: EARLY, unavailable: [BOOKED, SUNDAYS] });
		expect(root().dataset.size).toBe("md");
		expect(root().dataset.range).toBe("");
		expect(root().hasAttribute("data-picking")).toBe(false);
		expect(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"].map(placeOf)).toEqual([
			"start",
			"middle",
			"end",
			undefined,
		]);
		await press("2026-12-05");
		expect(root().dataset.picking).toBe("");
		expect(placeOf("2026-12-05")).toBe("single");
		const slots = [...root().querySelectorAll<HTMLElement>("[data-slot]")].map(
			(part) => part.dataset.slot,
		);
		expect([...new Set(slots)]).toEqual([
			"header",
			"previous",
			"next",
			"months",
			"month",
			"title",
			"grid",
			"weekday",
			"cell",
			"day",
			"message",
		]);
	});

	it("calendar/data-attributes: puts data-booked on booked days alone, not on closed ones", async () => {
		await mount({ unavailable: [BOOKED, SUNDAYS], max: "2026-12-30" });
		expect(all("[data-booked]")).toEqual([button("2026-12-12")]);
		for (const closed of ["2026-12-13", "2026-12-31"]) {
			expect(button(closed).getAttribute("aria-disabled")).toBe("true");
		}
	});

	it(
		"calendar/deterministic-dom: has no id, and a pick changes no element",
		interactive,
		async () => {
			await mount({ start: "2026-12-23" });
			const elements = () => [...root().querySelectorAll("*")];
			const before = elements();
			expect(before.filter((element) => element.id)).toEqual([]);
			await press("2026-12-09");
			const after = elements();
			expect(after).toHaveLength(before.length);
			expect(after.every((element, index) => element === before[index])).toBe(true);
		},
	);

	// Days.

	it("calendar/days-once: leaves the cells outside the month blank, so no date shows twice", async () => {
		await mount({ months: 2 });
		const dates = shownDates();
		expect(dates).toHaveLength(31 + 31);
		expect(new Set(dates).size).toBe(dates.length);
		const blank = all("td:not([aria-selected])");
		expect(blank.length).toBeGreaterThan(0);
		expect(blank.map((each) => each.textContent.trim()).join("")).toBe("");
	});

	/** The first name in the weekday row, and the day under it in the first full week. */
	const weekStart = () => [
		find("th").textContent.trim(),
		all("tbody tr")[1]!.querySelector<HTMLElement>("[data-date]")!.dataset.date,
	];

	it("calendar/first-day: starts the week on Sunday in en-US", async () => {
		await mount({ locale: "en-US" });
		expect(weekStart()).toEqual(["Sun", "2026-12-06"]);
	});

	it("calendar/first-day: starts the week on Saturday in ar-EG, right to left", async () => {
		await mount({ locale: "ar-EG", dir: "rtl" });
		expect(weekStart()).toEqual(["س", "2026-12-05"]);
	});

	it("calendar/first-day: starts the week on firstDay when it's set", async () => {
		await mount({ locale: "en-US", firstDay: 1 });
		expect(weekStart()).toEqual(["Mon", "2026-12-07"]);
	});

	it("calendar/first-day: starts the week on the day the locale asks for", async () => {
		await mount({ locale: "en-US-u-fw-mon" });
		expect(weekStart()).toEqual(["Mon", "2026-12-07"]);
	});

	it("calendar/locale-text: takes names, order, digits and months from the locale", async () => {
		const view = await mount({ locale: "de-DE" });
		expect(titles()).toEqual(["Dezember 2026"]);
		expect(nameOf("2026-12-23")).toBe("Mittwoch, 23. Dezember 2026");
		await view.unmount();
		await mount({ locale: "fa-IR", dir: "rtl" });
		// Azar 1405 is 30 days, from 22 November.
		expect(shownDates().at(0)).toBe("2026-11-22");
		expect(shownDates()).toHaveLength(30);
		expect(button("2026-11-22").textContent.trim()).toBe("۱");
	});

	it("calendar/language: marks its language on the root, and takes its words from labels", async () => {
		await mount({
			locale: "de-DE",
			labels: { previous: "Voriger Monat", today: "heute", unavailable: "Nicht verfügbar" },
			max: "2026-12-24",
		});
		expect(root().lang).toBe("de-DE");
		expect(previous().getAttribute("aria-label")).toBe("Voriger Monat");
		expect(nameOf(TODAY)).toBe("Montag, 21. Dezember 2026, heute");
		expect(nameOf("2026-12-25")).toBe("Freitag, 25. Dezember 2026. Nicht verfügbar");
		// One that's left out keeps its default.
		expect(next().getAttribute("aria-label")).toBe("Next month");
	});

	it("calendar/same-date: picks the date people pressed", interactive, async () => {
		await mount();
		await press("2026-12-09");
		await expect.poll(() => output("value")).toBe("2026-12-09");
		expect(nameOf("2026-12-09")).toBe("Wednesday, December 9, 2026, selected");
	});

	it(
		"calendar/browser-today: marks the browser's own date once the script runs",
		interactive,
		async () => {
			await mount({ today: undefined });
			const now = new Date();
			const local = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
				.map((part) => String(part).padStart(2, "0"))
				.join("-");
			await expect.poll(() => all('[role="group"] [aria-current="date"]')).toEqual([cell(local)]);
			expect(all('[data-slot="month"]')).toHaveLength(1);
		},
	);

	// The keyboard.

	it("calendar/one-tab-stop: stops on the picked day, or on today, or on the first day people can reach", async () => {
		const expected: Array<[CalendarCaseProps, string]> = [
			[{ start: "2026-12-23" }, "2026-12-23"],
			[
				{
					range: true,
					startRange: { start: "2026-11-23", end: "2026-12-05" },
					startMonth: "2026-12-01",
				},
				"2026-12-05",
			],
			[{}, TODAY],
			[{ min: "2026-12-24" }, "2026-12-24"],
			[{ startMonth: "2027-03-15" }, "2027-03-01"],
			// Past a limit too, like an old booking.
			[{ start: "2026-12-23", min: "2027-02-01" }, "2026-12-23"],
			[{ start: "2026-12-23", max: "2026-10-31" }, "2026-12-23"],
			[{ startMonth: "2026-12-01", max: "2026-10-31" }, "2026-12-01"],
		];
		for (const [props, stop] of expected) {
			const view = await mount(props);
			expect(stops()).toEqual([stop]);
			await view.unmount();
		}
	});

	it(
		"calendar/one-tab-stop: follows focus, and goes back to the value once focus leaves",
		interactive,
		async () => {
			await mount({ start: "2026-12-23" });
			next().focus();
			await userEvent.keyboard("{Tab}");
			await expect.poll(focusedDate).toBe("2026-12-23");
			await goes(undefined, "{ArrowRight}", "2026-12-24");
			expect(stops()).toEqual(["2026-12-24"]);
			await userEvent.keyboard("{Tab}");
			expect(document.activeElement?.id).toBe("preset");
			await expect.poll(stops).toEqual(["2026-12-23"]);
		},
	);

	it("calendar/arrow-keys: moves by a day and by a week", interactive, async () => {
		await mount();
		await goes("2026-12-16", "{ArrowRight}", "2026-12-17");
		await goes("2026-12-16", "{ArrowLeft}", "2026-12-15");
		await goes("2026-12-16", "{ArrowDown}", "2026-12-23");
		await goes("2026-12-16", "{ArrowUp}", "2026-12-09");
	});

	it(
		"calendar/arrows-follow-direction: Left goes to the day before in en-US",
		interactive,
		async () => {
			await mount({ locale: "en-US" });
			await goes("2026-12-16", "{ArrowLeft}", "2026-12-15");
			await goes(undefined, "{ArrowRight}", "2026-12-16");
			await goes(undefined, "{Home}", "2026-12-13");
		},
	);

	it(
		"calendar/arrows-follow-direction: Left goes to the next day in ar-EG, right to left",
		interactive,
		async () => {
			await mount({ locale: "ar-EG", dir: "rtl" });
			await goes("2026-12-16", "{ArrowLeft}", "2026-12-17");
			await goes(undefined, "{ArrowRight}", "2026-12-16");
			// The week starts on Saturday in Egypt.
			await goes(undefined, "{Home}", "2026-12-12");
		},
	);

	it("calendar/home-end: goes to the first and the last day of the week", interactive, async () => {
		await mount();
		await goes("2026-12-16", "{Home}", "2026-12-13");
		await goes("2026-12-16", "{End}", "2026-12-19");
		await goes("2026-12-01", "{Home}", "2026-11-29");
	});

	it(
		"calendar/page-keys: moves a month, and a year with Shift, to the same day or the month's last",
		interactive,
		async () => {
			await mount({ startMonth: "2027-01-01" });
			await goes("2027-01-31", "{PageDown}", "2027-02-28");
			await goes(undefined, "{PageUp}", "2027-01-28");
			await goes(undefined, "{Shift>}{PageDown}{/Shift}", "2028-01-28");
			await goes(undefined, "{Shift>}{PageUp}{/Shift}", "2027-01-28");
		},
	);

	it(
		"calendar/page-keys: goes from Adar to Adar II, and from either Adar to Adar",
		interactive,
		async () => {
			// 10 Adar 5786, 10 Adar I and 10 Adar II 5787, and 10 Adar 5788.
			for (const [from, key, to] of [
				["2026-02-27", "{PageDown}", "2027-03-19"],
				["2027-02-17", "{PageDown}", "2028-03-08"],
				["2027-03-19", "{PageDown}", "2028-03-08"],
				["2028-03-08", "{PageUp}", "2027-03-19"],
				["2027-02-17", "{PageUp}", "2026-02-27"],
				["2027-03-19", "{PageUp}", "2026-02-27"],
			] as const) {
				const view = await mount({ locale: "en-US-u-ca-hebrew", startMonth: from });
				await goes(from, `{Shift>}${key}{/Shift}`, to);
				await view.unmount();
			}
		},
	);

	it(
		"calendar/crosses-months: turns to the new day, no further than it takes, with focus on it",
		interactive,
		async () => {
			await mount({ months: 2 });
			await goes("2026-12-31", "{ArrowRight}", "2027-01-01");
			expect(titles()).toEqual(["December 2026", "January 2027"]);
			await goes("2027-01-31", "{ArrowRight}", "2027-02-01");
			expect(titles()).toEqual(["January 2027", "February 2027"]);
			await goes("2027-01-01", "{ArrowLeft}", "2026-12-31");
			expect(titles()).toEqual(["December 2026", "January 2027"]);
			expect(output("months")).toBe("2027-01-01 2026-12-01");
			expect(stops()).toEqual(["2026-12-31"]);
		},
	);

	it(
		"calendar/limits: stops keys and buttons at min and max, and keeps focus on the button",
		interactive,
		async () => {
			await mount({ min: "2026-12-10", max: "2027-01-05" });
			await goes("2026-12-11", "{PageUp}", "2026-12-10");
			await goes(undefined, "{ArrowLeft}", "2026-12-10");
			expect(previous().getAttribute("aria-disabled")).toBe("true");
			await click(previous());
			expect(titles()).toEqual(["December 2026"]);
			await click(next());
			await expect.poll(titles).toEqual(["January 2027"]);
			expect(next().getAttribute("aria-disabled")).toBe("true");
			expect(document.activeElement).toBe(next());
			await userEvent.keyboard("{Enter}");
			await frames();
			expect(output("months")).toBe("2027-01-01");
			await goes("2027-01-04", "{PageDown}", "2027-01-05");
		},
	);

	it("calendar/limits: opens on the first or the last month people can pick from", async () => {
		const view = await mount({ min: "2027-03-10" });
		expect([titles(), stops()]).toEqual([["March 2027"], ["2027-03-10"]]);
		await view.unmount();
		await mount({ max: "2026-10-05" });
		expect(titles()).toEqual(["October 2026"]);
	});

	it("calendar/limits: goes to the limit from a value past it", interactive, async () => {
		const view = await mount({ start: "2026-12-23", min: "2027-02-01" });
		await goes("2026-12-23", "{ArrowRight}", "2027-02-01");
		expect(stops()).toHaveLength(1);
		await view.unmount();
		await mount({ start: "2026-12-23", max: "2026-10-31" });
		await goes("2026-12-23", "{ArrowLeft}", "2026-10-31");
		expect(stops()).toHaveLength(1);
	});

	it(
		"calendar/modifier-keys: leaves keys with a modifier, and Escape, to the page",
		interactive,
		async () => {
			await mount();
			expect(takes("2026-12-16", "ArrowLeft")).toBe(true);
			expect(takes("2026-12-16", "ArrowLeft", { altKey: true })).toBe(false);
			expect(takes("2026-12-16", "ArrowLeft", { metaKey: true })).toBe(false);
			expect(takes("2026-12-16", "Home", { ctrlKey: true })).toBe(false);
			expect(takes("2026-12-16", "ArrowLeft", { shiftKey: true })).toBe(false);
			expect(takes("2026-12-16", "Escape")).toBe(false);
			expect(takes("2026-12-16", "a")).toBe(false);
		},
	);

	// Picking a date.

	it(
		"calendar/keeps-focus: leaves focus on the picked day, and on the button that turned the month",
		interactive,
		async () => {
			await mount();
			await press("2026-12-09");
			expect(focusedDate()).toBe("2026-12-09");
			await click(next());
			await expect.poll(titles).toEqual(["January 2027"]);
			expect(document.activeElement).toBe(next());
		},
	);

	it(
		"calendar/keeps-focus: focuses a pressed day in a browser that doesn't, like Safari",
		interactive,
		async () => {
			await mount();
			button("2026-12-09").click();
			expect(focusedDate()).toBe("2026-12-09");
		},
	);

	for (const range of [false, true]) {
		for (const months of [1, 2] as const) {
			it(
				`calendar/steady-months: picking ${range ? "a range" : "a date"} in the last of ${months} shown turns nothing`,
				interactive,
				async () => {
					await mount({ months, range });
					const [first, last] =
						months === 1
							? (["2026-12-14", "2026-12-16"] as const)
							: (["2027-01-13", "2027-01-15"] as const);
					const before = titles();
					const kept = [button(first), button(last)];
					await press(first);
					await press(last);
					await expect.poll(() => output("value")).toBe(range ? `${first}/${last}` : last);
					expect(titles()).toEqual(before);
					expect(button(first) === kept[0] && button(last) === kept[1]).toBe(true);
					expect(document.activeElement === kept[1]).toBe(true);
					expect(output("months")).toBe("");
				},
			);
		}
	}

	it(
		"calendar/steady-months: turns for a value set out of sight, and reports the month's first day",
		interactive,
		async () => {
			await mount({ range: true, months: 2 });
			await app("preset");
			expect(titles()).toEqual(["December 2026", "January 2027"]);
			await app("far");
			await expect.poll(titles).toEqual(["June 2027", "July 2027"]);
			expect(output("months")).toBe("2027-06-01");
			await app("clear");
			expect(titles()).toEqual(["June 2027", "July 2027"]);
			await app("march");
			await expect.poll(titles).toEqual(["March 2030", "April 2030"]);
		},
	);

	it(
		"calendar/controllable: reports each change of value and month once",
		interactive,
		async () => {
			await mount();
			await press("2026-12-09");
			await press("2026-12-09");
			expect(output("values")).toBe("2026-12-09");
			await click(next());
			await expect.poll(() => output("months")).toBe("2027-01-01");
		},
	);

	it(
		"calendar/controllable: keeps its own value and month when nothing is bound",
		interactive,
		async () => {
			await mount({ scenario: "unbound" });
			await press("2026-12-09");
			expect(cell("2026-12-09").getAttribute("aria-selected")).toBe("true");
			await click(next());
			await expect.poll(titles).toEqual(["January 2027"]);
		},
	);

	it(
		"calendar/controllable: drops a half-picked day for a preset pressed halfway through a range",
		interactive,
		async () => {
			await mount({ range: true });
			await press("2026-12-02");
			await app("preset");
			await expect.poll(() => root().hasAttribute("data-picking")).toBe(false);
			expect(cell("2026-12-02").getAttribute("aria-selected")).toBe("false");
			expect(placeOf("2026-12-14")).toBe("start");
			// The next press starts a range. It doesn't finish one from the 2nd.
			await press("2026-12-22");
			expect(output("values")).toBe("2026-12-14/2026-12-20");
			expect(nameOf("2026-12-22")).toContain("start of range");
		},
	);

	it(
		"calendar/controllable: keeps a half-picked day when the app renders the same value again",
		interactive,
		async () => {
			await mount({ range: true, startRange: EARLY });
			await press("2026-12-09");
			await app("again");
			await expect.poll(() => root().dataset.size).toBe("lg");
			expect(placeOf("2026-12-09")).toBe("single");
		},
	);

	it("calendar/controllable: drops a half-picked day when range changes", interactive, async () => {
		await mount({ range: true });
		await press("2026-12-09");
		expect(root().hasAttribute("data-picking")).toBe(true);
		await app("kind");
		await expect.poll(() => root().hasAttribute("data-range")).toBe(false);
		expect(root().hasAttribute("data-picking")).toBe(false);
		expect(cell("2026-12-09").getAttribute("aria-selected")).toBe("false");
	});

	it(
		"calendar/announces-pick: announces the date, and a range without what its ends share",
		interactive,
		async () => {
			const view = await mount();
			await press("2026-12-09");
			await expect.poll(() => announced().at(-1)).toBe("Wednesday, December 9, 2026, selected");
			await view.unmount();
			await mount({ range: true });
			await press("2026-12-09");
			await press("2026-12-11");
			await expect.poll(() => announced().at(-1)).toMatch(/^December 9\s–\s11, 2026, selected$/u);
		},
	);

	it(
		"calendar/announces-month: announces a month from a button or a select, and not from a key",
		interactive,
		async () => {
			await mount({ caption: "select", months: 2 });
			await click(next());
			await expect.poll(announced).toEqual(["January 2027, February 2027"]);
			await userEvent.selectOptions(select("year"), "2030-01-01");
			await expect.poll(() => announced().at(-1)).toBe("January 2030, February 2030");
			const count = announced().length;
			await goes("2030-01-01", "{PageUp}", "2029-12-01");
			expect(announced()).toHaveLength(count);
		},
	);

	it("readonly: people can look and turn the months, and pick nothing", interactive, async () => {
		await mount({ readonly: true, start: "2026-12-23" });
		expect(find('[role="grid"]').getAttribute("aria-readonly")).toBe("true");
		await press("2026-12-09");
		expect(output("values")).toBe("");
		await goes("2026-12-09", "{ArrowRight}", "2026-12-10");
		await click(next());
		await expect.poll(titles).toEqual(["January 2027"]);
	});

	it("disabled: nothing picks or turns, and every part says so", interactive, async () => {
		await mount({ disabled: true, caption: "select" });
		expect(root().getAttribute("aria-disabled")).toBe("true");
		expect(select("month").disabled && select("year").disabled).toBe(true);
		await press("2026-12-09");
		await click(next());
		expect([output("values"), output("months")]).toEqual(["", ""]);
		expect(button("2026-12-09").getAttribute("aria-disabled")).toBe("true");
	});

	it("disabled: the keys go to the days shown, and turn nothing", interactive, async () => {
		await mount({ disabled: true });
		await goes("2026-12-16", "{ArrowRight}", "2026-12-17");
		for (const [date, key] of [
			["2026-12-31", "{ArrowRight}"],
			["2026-12-01", "{ArrowLeft}"],
			["2026-12-16", "{PageDown}"],
			["2026-12-16", "{Shift>}{PageUp}{/Shift}"],
		] as const) {
			await goes(date, key, date);
			expect([titles(), output("months"), focusedDate()]).toEqual([["December 2026"], "", date]);
		}
	});

	it("works in a Popover", interactive, async () => {
		await mount({ scenario: "popover" });
		await click(find("#trigger"));
		await expect.poll(() => find("#date").matches(":popover-open")).toBe(true);
		await press("2026-12-09");
		await goes(undefined, "{ArrowRight}", "2026-12-10");
		await userEvent.keyboard("{Enter}");
		// The same value as outside a Popover, and the Popover stays open until people close it.
		await expect.poll(() => output("values")).toBe("2026-12-09 2026-12-10");
		expect(find("#date").matches(":popover-open")).toBe(true);
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => find("#date").matches(":popover-open")).toBe(false);
	});

	// Unavailable days.

	it("calendar/unavailable-reachable: goes to one with the keys", interactive, async () => {
		await mount({ unavailable: [BOOKED] });
		await goes("2026-12-11", "{ArrowRight}", "2026-12-12");
		await goes(undefined, "{ArrowRight}", "2026-12-13");
	});

	it(
		"calendar/unavailable-inert: has aria-disabled, and a press picks nothing",
		interactive,
		async () => {
			await mount({ unavailable: [BOOKED], min: "2026-12-05" });
			for (const date of ["2026-12-12", "2026-12-04"]) {
				expect(button(date).getAttribute("aria-disabled")).toBe("true");
				expect(button(date).hasAttribute("disabled")).toBe(false);
				await press(date);
				await userEvent.keyboard("{Enter}");
			}
			await frames();
			expect(output("values")).toBe("");
			expect(button("2026-12-05").hasAttribute("aria-disabled")).toBe(false);
		},
	);

	it(
		"calendar/unavailable-reason: says why in its name, and under the days once it has focus",
		interactive,
		async () => {
			await mount({ unavailable: [BOOKED, SUNDAYS] });
			expect(nameOf("2026-12-12")).toBe("Saturday, December 12, 2026. Fully booked");
			expect(message()).toBe("");
			await goes("2026-12-11", "{ArrowRight}", "2026-12-12");
			await expect.poll(message).toBe("Fully booked");
			await press("2026-12-13");
			await expect.poll(message).toBe("Closed on Sundays");
			await expect.poll(() => announced().at(-1)).toBe("Closed on Sundays");
			// It stays while focus is on a button inside the Calendar, and goes once focus leaves.
			previous().focus();
			await frames();
			expect(message()).toBe("Closed on Sundays");
			find("#preset").focus();
			await expect.poll(message).toBe("");
		},
	);

	it("takes a day, a span, an open end and weekdays", async () => {
		await mount({
			unavailable: [
				{ end: "2026-12-02", reason: "Past" },
				{ start: "2026-12-10", end: "2026-12-11", reason: "Holiday" },
				{ start: "2026-12-14", end: "2026-12-31", weekdays: [1], reason: "Closed on Mondays" },
			],
		});
		const closed = all('[data-date][aria-disabled="true"]').map((day) =>
			day.dataset.date!.slice(-2),
		);
		expect(closed).toEqual(["01", "02", "10", "11", "14", "21", "28"]);
	});

	// Picking a range.

	for (const [order, one, other] of [
		["forwards", "2026-12-16", "2026-12-18"],
		["backwards", "2026-12-18", "2026-12-16"],
	] as const) {
		it(`calendar/range-presses: picks one ${order}`, interactive, async () => {
			await mount({ range: true });
			await press(one);
			await press(other);
			await expect.poll(() => output("values")).toBe("2026-12-16/2026-12-18");
		});
	}

	it(
		"calendar/range-presses: picks one day with two presses on it, and reports the same range once",
		interactive,
		async () => {
			await mount({ range: true });
			for (let time = 0; time < 4; time++) {
				await press("2026-12-16");
			}
			expect(output("values")).toBe("2026-12-16/2026-12-16");
			expect(root().hasAttribute("data-picking")).toBe(false);
			expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026, selected");
		},
	);

	it(
		"calendar/range-presses: picks one over months people turned to in between",
		interactive,
		async () => {
			await mount({ range: true });
			await press("2026-12-28");
			await click(next());
			await expect.poll(message).toBe("Pick an end date");
			await press("2027-01-03");
			await expect.poll(() => output("values")).toBe("2026-12-28/2027-01-03");
			expect(titles()).toEqual(["January 2027"]);
		},
	);

	it(
		"calendar/range-hint: shows and announces that the first press wants an end date",
		interactive,
		async () => {
			await mount({ range: true });
			await press("2026-12-16");
			await expect.poll(message).toBe("Pick an end date");
			await expect
				.poll(() => announced().at(-1))
				.toBe("Wednesday, December 16, 2026, start of range. Pick an end date");
			await press("2026-12-18");
			await expect.poll(message).toBe("");
		},
	);

	it(
		"calendar/range-keeps-value: changes the value once, with both ends",
		interactive,
		async () => {
			await mount({ range: true, startRange: EARLY });
			await press("2026-12-16");
			expect(output("value")).toBe("2026-12-01/2026-12-03");
			expect(output("values")).toBe("");
			await press("2026-12-18");
			await expect.poll(() => output("values")).toBe("2026-12-16/2026-12-18");
		},
	);

	it(
		"calendar/range-restart: starts a new one after a full range, and past an unavailable day",
		interactive,
		async () => {
			await mount({ range: true, startRange: EARLY, unavailable: [BOOKED] });
			await press("2026-12-10");
			expect(cell("2026-12-02").getAttribute("aria-selected")).toBe("false");
			expect(placeOf("2026-12-10")).toBe("single");
			await press("2026-12-16");
			expect(cell("2026-12-10").getAttribute("aria-selected")).toBe("false");
			expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026, start of range");
			expect(output("values")).toBe("");
			await press("2026-12-18");
			await expect.poll(() => output("values")).toBe("2026-12-16/2026-12-18");
		},
	);

	it(
		"calendar/range-gap: runs over no unavailable day, and says that a day past one starts a new range",
		interactive,
		async () => {
			await mount({ range: true, unavailable: [BOOKED] });
			await press("2026-12-10");
			expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026. Starts a new range");
			expect(button("2026-12-16").hasAttribute("aria-disabled")).toBe(false);
			expect(nameOf("2026-12-11")).toBe("Friday, December 11, 2026");
			await goes("2026-12-16", "{ArrowRight}", "2026-12-17");
			await expect.poll(message).toBe("Starts a new range");
		},
	);

	it(
		"calendar/range-gap: runs over one with acrossUnavailable, and still never ends on one",
		interactive,
		async () => {
			await mount({ range: true, unavailable: [BOOKED], acrossUnavailable: true });
			await press("2026-12-10");
			expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026");
			await press("2026-12-12");
			expect(output("values")).toBe("");
			await press("2026-12-16");
			await expect.poll(() => output("values")).toBe("2026-12-10/2026-12-16");
		},
	);

	it(
		"calendar/range-preview: shows the range up to the focus or the pointer between the presses",
		interactive,
		async () => {
			await mount({ range: true, unavailable: [BOOKED] });
			const places = () => ["2026-12-08", "2026-12-09", "2026-12-10"].map(placeOf);
			await press("2026-12-10");
			await goes("2026-12-10", "{ArrowLeft}", "2026-12-09");
			await goes(undefined, "{ArrowLeft}", "2026-12-08");
			await expect.poll(places).toEqual(["start", "middle", "end"]);
			await userEvent.hover(button("2026-12-09"));
			await expect.poll(places).toEqual([undefined, "start", "end"]);
			// It would run over a booked day, so there's no range to show.
			await userEvent.hover(button("2026-12-16"));
			await expect.poll(places).toEqual([undefined, undefined, "single"]);
			expect(output("values")).toBe("");
		},
	);

	it("calendar/range-preview: never ends on an unavailable day", interactive, async () => {
		await mount({ range: true, unavailable: [BOOKED], acrossUnavailable: true });
		await press("2026-12-10");
		await userEvent.hover(button("2026-12-13"));
		await expect.poll(() => placeOf("2026-12-13")).toBe("end");
		expect(placeOf("2026-12-12")).toBe("middle");
		await userEvent.hover(button("2026-12-12"), { force: true });
		await expect.poll(() => placeOf("2026-12-10")).toBe("single");
		expect(cell("2026-12-12").getAttribute("aria-selected")).toBe("false");
	});

	// The selects.

	it(
		"the selects: list the months of the year shown, and the years between the limits",
		interactive,
		async () => {
			await mount({ caption: "select", min: "2020-05-10", max: "2030-03-05" });
			const picked = (part: "month" | "year") => select(part).selectedOptions[0]?.label;
			expect([picked("month"), picked("year")]).toEqual(["December", "2026"]);
			expect([...select("year").options].map((option) => option.label)).toEqual(
				Array.from({ length: 11 }, (_, index) => String(2020 + index)),
			);
			await userEvent.selectOptions(select("month"), "2026-03-01");
			await expect.poll(titles).toEqual(["March 2026"]);
			await userEvent.selectOptions(select("month"), "2026-12-01");
			await expect.poll(titles).toEqual(["December 2026"]);
			// December 2030 is past max, so it goes to the last month there is.
			await userEvent.selectOptions(select("year"), "2030-01-01");
			await expect.poll(titles).toEqual(["March 2030"]);
			await expect.poll(() => select("month").value).toBe("2030-03-01");
			expect(select("year").value).toBe("2030-01-01");
			const disabled = () => [...select("month").options].filter((option) => option.disabled);
			await expect.poll(() => disabled()[0]?.label).toBe("April");
			expect(disabled()).toHaveLength(9);
			expect(output("months")).toBe("2026-03-01 2026-12-01 2030-03-01");
		},
	);

	it("the selects: list both of a year's names where a new era cuts it short", async () => {
		await mount({
			caption: "select",
			locale: "ja-JP-u-ca-japanese",
			startMonth: "2019-06-01",
			min: "2018-06-01",
			max: "2020-06-01",
		});
		expect([...select("year").options].map((option) => option.label)).toEqual([
			"平成30年",
			"平成31年",
			"令和元年",
			"令和2年",
		]);
	});

	it("the selects: follow a month turned by a button or a key", interactive, async () => {
		await mount({ caption: "select" });
		await click(next());
		await expect.poll(() => select("month").value).toBe("2027-01-01");
		await expect.poll(() => select("year").value).toBe("2027-01-01");
		await goes("2027-01-01", "{ArrowLeft}", "2026-12-31");
		await expect.poll(() => select("month").value).toBe("2026-12-01");
		await expect.poll(() => select("year").value).toBe("2026-01-01");
	});

	// Dates and the root.

	it(
		"calendar/iso-dates: reports dates as YYYY-MM-DD, whatever the locale's calendar system",
		interactive,
		async () => {
			await mount({ range: true, locale: "fa-IR", dir: "rtl" });
			await press("2026-12-09");
			await press("2026-12-11");
			await click(next());
			await expect.poll(() => output("values")).toBe("2026-12-09/2026-12-11");
			// The first of Dey.
			await expect.poll(() => output("months")).toBe("2026-12-22");
		},
	);

	it(
		"calendar/root-attributes: puts attributes, classes and listeners on the root",
		interactive,
		async () => {
			await mount({ scenario: "custom" });
			expect(root().id).toBe("delivery");
			expect(root().classList.contains("wide")).toBe(true);
			expect(root().dataset.testid).toBe("root");
			root().dispatchEvent(new AnimationEvent("animationend", { bubbles: true }));
			await expect.poll(() => output("ended")).toBe("1");
		},
	);

	it("fills the previous and next slots, for icons of your own", async () => {
		await mount({ scenario: "custom" });
		for (const [element, icon] of [
			[previous(), "back"],
			[next(), "on"],
		] as const) {
			expect(element.querySelector(`i.${icon}`)).not.toBeNull();
			expect(element.querySelector("svg")).toBeNull();
		}
	});

	it(
		"calendar/dev-warnings: warns about a missing name, a bad date, limits that cross and a value of the wrong shape",
		interactive,
		async () => {
			allowConsole(/^\[ICalendar\] /, "each Calendar makes a mistake it warns about");
			const said = async (props: CalendarCaseProps) => {
				const from = capturedConsole().length;
				const view = await mount(props);
				await view.unmount();
				return capturedConsole()
					.slice(from)
					.map((entry) => entry.message)
					.filter((text) => text.startsWith("[ICalendar]"))
					.join("\n");
			};
			expect(await said({ label: "" })).toContain("has no name");
			expect(await said({ min: "2026-02-30" })).toContain('can\'t read min="2026-02-30"');
			expect(await said({ startMonth: "12/2026" })).toContain('can\'t read month="12/2026"');
			expect(await said({ min: "2027-01-01", max: "2026-01-01" })).toContain("after its max");
			expect(await said({ unavailable: [{ start: "soon", reason: "Closed" }] })).toContain(
				"left out an entry of unavailable",
			);
			expect(await said({ start: "tomorrow" })).toContain("can't read its value");
			expect(await said({ range: true, start: "2026-12-23" })).toContain("{ start, end }");
			expect(
				await said({ range: true, startRange: { start: "2026-12-23", end: "2026-12-01" } }),
			).toContain("start the earlier date");
			expect(await said({ range: true, startRange: EARLY, unavailable: [SUNDAYS] })).toBe("");
		},
	);

	it("treats a date it can't read as none, and still shows a month", async () => {
		allowConsole(/^\[ICalendar\] /, "none of its dates is one");
		await mount({
			min: "soon",
			start: "2026-13-01",
			startMonth: "nope",
			unavailable: [{ start: "soon", reason: "Closed" }],
		});
		expect(titles()).toEqual(["December 2026"]);
		expect(all('[aria-selected="true"], [data-date][aria-disabled]')).toEqual([]);
	});

	it("stays within the years it can write", interactive, async () => {
		const view = await mount({ months: 2, start: "9999-12-31" });
		expect(titles()).toEqual(["December 9899", "January 9900"]);
		expect(next().getAttribute("aria-disabled")).toBe("true");
		await view.unmount();
		await mount({ startMonth: "0101-01-01" });
		await goes("0101-01-01", "{Shift>}{PageUp}{/Shift}", "0101-01-01");
	});

	it(
		"calendar/stable-height: is as tall in every month, and leaves its room before it has a month",
		interactive,
		async () => {
			await mount({ caption: "select", startMonth: "2026-02-01", firstDay: 7 });
			// February 2026 is four weeks from a Sunday, and May is six.
			const { height } = root().getBoundingClientRect();
			await userEvent.selectOptions(select("month"), "2026-05-01");
			await expect.poll(titles).toEqual(["May 2026"]);
			expect(all("tbody tr")).toHaveLength(6);
			expect(root().getBoundingClientRect().height).toBeCloseTo(height, 0);
		},
	);
});
