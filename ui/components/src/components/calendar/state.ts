/**
 * What the Calendar shows, worked out from its props, with no framework and no page in it: the months
 * and their weeks, each day's name and state, the one tab stop, and what a press on a day does. The
 * server and every target run it, Astro included.
 *
 * The weeks hold nothing that changes as people pick. Each day's state is looked up apart, so a pick
 * changes attributes and never the day's button, and focus stays on it.
 */
import {
	addDays,
	addMonths,
	clamp,
	dayNumber,
	EARLIEST,
	isDate,
	LATEST,
	longDate,
	longRange,
	monthName,
	monthsOfYear,
	monthStart,
	monthTitle,
	nextMonth,
	weekdayOf,
	yearName,
	yearsBetween,
} from "./dates";
import type { CalendarBaseProps, CalendarLabels, DateRange, UnavailableDates } from "./types.ts";

type CalendarValue = string | DateRange | undefined;

/** Everything a day's name and state depend on. */
export interface CalendarState {
	value: CalendarValue;
	range: boolean;
	/** The first end of a range, once people have picked it. The value waits for the second. */
	half: string;
	/** The day the pointer or the focus is on, which a half-picked range would run to. */
	reached: string;
	/** The day with focus, while focus is in the Calendar. */
	focused: string;
	/** The first day shown, and the day after the last one. Both are `""` with no month to show. */
	first: string;
	end: string;
	min: string | undefined;
	max: string | undefined;
	unavailable: Array<UnavailableDates> | undefined;
	acrossUnavailable: boolean;
	today: string;
	locale: string;
	readonly: boolean;
	disabled: boolean;
	words: CalendarLabels;
}

export type RangePlace = "single" | "start" | "middle" | "end";

export interface DayState {
	/** The whole name. Focus is on the button and the states are on its cell, so the name says them too. */
	name: string;
	/** Where it is in what's picked, or nothing when it isn't. */
	place?: RangePlace;
	today: boolean;
	/** Why people can't pick it, or nothing when they can. */
	reason?: string;
	booked: boolean;
}

/** A cell, with an empty `date` outside its month. */
export interface CalendarCell {
	key: string;
	date: string;
	number: string;
}

export interface CalendarMonth {
	key: string;
	/** Its first day, or `""` for the room kept for a month the server can't know. */
	start: string;
	title: string;
	weeks: Array<{ key: string; cells: Array<CalendarCell> }>;
}

const ENGLISH: CalendarLabels = {
	previous: "Previous month",
	next: "Next month",
	month: "Month",
	year: "Year",
	today: "today",
	selected: "selected",
	rangeStart: "start of range",
	rangeEnd: "end of range",
	inRange: "in range",
	unavailable: "Unavailable",
	pickEnd: "Pick an end date",
	newRange: "Starts a new range",
};

export const wordsFor = (labels: Partial<CalendarLabels> | undefined): CalendarLabels => ({
	...ENGLISH,
	...labels,
});

/** The first and the last date people can reach. A limit that isn't a date is none. */
function limitsOf(min: string | undefined, max: string | undefined): DateRange {
	return {
		start: isDate(min) && min > EARLIEST ? min : EARLIEST,
		end: isDate(max) && max < LATEST ? max : LATEST,
	};
}

/** The date, or the limit it's past. */
export function withinLimits(date: string, min: string | undefined, max: string | undefined) {
	const limits = limitsOf(min, max);
	return clamp(date, limits.start, limits.end);
}

/** Today's date: the one the page gives, or else the browser's own. */
export const todayFrom = (today: string | undefined, browserToday: string): string =>
	isDate(today) ? today : browserToday;

/** The value as two ends, which are the same day for a date. One of the wrong shape counts as none. */
export function chosenRange(value: CalendarValue, range: boolean): DateRange | undefined {
	if (typeof value === "string") {
		return !range && isDate(value) ? { start: value, end: value } : undefined;
	}
	const isRange =
		range && !!value && isDate(value.start) && isDate(value.end) && value.start <= value.end;
	return isRange ? value : undefined;
}

/** The value as text, which is the same for two that are equal. */
export function valueKey(value: CalendarValue, range: boolean): string {
	const chosen = chosenRange(value, range);
	return chosen ? `${chosen.start}/${chosen.end}` : "";
}

/** The first day of the first month shown: `month`'s, or the value's at the start, or today's. */
export function firstShown(
	month: string,
	began: string,
	today: string,
	min: string | undefined,
	max: string | undefined,
	locale: string,
): string {
	const anchor = [month, began, today && withinLimits(today, min, max)].find(isDate);
	return anchor ? monthStart(clamp(anchor, EARLIEST, LATEST), locale) : "";
}

/** The day after the last one shown. */
export const endShown = (first: string, months: number, locale: string) =>
	first ? addMonths(first, months, locale) : "";

/** The first of the months to show so `date` is in sight. Only as far as it takes: a later day turns up in the last one. */
export function monthToReach(date: string, first: string, months: number, locale: string): string {
	const start = monthStart(date, locale);
	return date < first ? start : addMonths(start, 1 - months, locale);
}

/** The month a new value turns to, or nothing while either of its ends is in sight. */
export function monthForValue(state: CalendarState): string | undefined {
	const chosen = chosenRange(state.value, state.range);
	return !chosen || isShown(chosen.start, state) || isShown(chosen.end, state)
		? undefined
		: monthStart(clamp(chosen.start, EARLIEST, LATEST), state.locale);
}

/** What people hear as they turn the months, like "December 2026, January 2027". */
export const titlesFrom = (first: string, months: number, locale: string) =>
	Array.from({ length: months }, (_, index) =>
		monthTitle(addMonths(first, index, locale), locale),
	).join(", ");

export const noPrevious = ({ disabled, first, min, max }: CalendarState) =>
	disabled || !first || first <= limitsOf(min, max).start;
export const noNext = ({ disabled, first, end, min, max }: CalendarState) =>
	disabled || !first || end > limitsOf(min, max).end;

/** The months shown, as weeks. With none to show yet, each is empty, and its room is kept. */
export function monthsShown(
	first: string,
	months: number,
	locale: string,
	weekStart: number,
): Array<CalendarMonth> {
	return Array.from({ length: months }, (_, index) => {
		if (!first) {
			return { key: `month-${index}`, start: "", title: "", weeks: [] };
		}
		const start = addMonths(first, index, locale);
		const after = nextMonth(start, locale);
		const dates = Array.from({ length: (weekdayOf(start) - weekStart + 7) % 7 }, () => "");
		for (let date = start; date < after; date = addDays(date, 1)) {
			dates.push(date);
		}
		while (dates.length % 7) {
			dates.push("");
		}
		return {
			key: start,
			start,
			title: monthTitle(start, locale),
			weeks: Array.from({ length: dates.length / 7 }, (_, row) => ({
				key: `${start}-week-${row}`,
				cells: dates.slice(row * 7, row * 7 + 7).map((date, column) => ({
					key: date || `${start}-empty-${row}-${column}`,
					date,
					number: date && dayNumber(date, locale),
				})),
			})),
		};
	});
}

const isShown = (date: string, { first, end }: CalendarState) =>
	!!date && date >= first && date < end;

/** The entries whose dates can be read. Without its limits, an entry would close every day. */
const readable = (unavailable: Array<UnavailableDates> | undefined) =>
	(unavailable ?? []).filter(({ start, end }) =>
		[start, end].every((date) => date === undefined || isDate(date)),
	);

const entryOn = (date: string, closed: Array<UnavailableDates>) =>
	closed.find(
		({ start, end = start, weekdays }) =>
			(!start || date >= start) &&
			(!end || date <= end) &&
			(!weekdays || weekdays.includes(weekdayOf(date))),
	);

/** Why people can't pick a day, or nothing when they can. */
function reasonFor(
	date: string,
	{ disabled, min, max, words }: CalendarState,
	closed: Array<UnavailableDates>,
): string | undefined {
	const isPast = date !== withinLimits(date, min, max);
	return disabled || isPast ? words.unavailable : entryOn(date, closed)?.reason;
}

/** The days around the first end with no unavailable one between, which a range can run over. */
function freeAround(state: CalendarState, closed: Array<UnavailableDates>): DateRange {
	const { half, first, end: after, acrossUnavailable } = state;
	if (!half || acrossUnavailable) {
		return { start: EARLIEST, end: LATEST };
	}
	let start = half;
	while (start >= first && !entryOn(addDays(start, -1), closed)) {
		start = addDays(start, -1);
	}
	let end = half;
	while (end < after && !entryOn(addDays(end, 1), closed)) {
		end = addDays(end, 1);
	}
	return { start, end };
}

const isOutside = (date: string, { start, end }: DateRange) => date < start || date > end;

const ordered = (one: string, other: string): DateRange =>
	one <= other ? { start: one, end: other } : { start: other, end: one };

function placeIn(date: string, picked: DateRange | undefined): RangePlace | undefined {
	if (!picked || isOutside(date, picked)) {
		return undefined;
	}
	if (picked.start === picked.end) {
		return "single";
	}
	if (date === picked.start) {
		return "start";
	}
	return date === picked.end ? "end" : "middle";
}

/** The state of each day shown, by its date. */
export function daysShown(state: CalendarState): Record<string, DayState> {
	const { value, range, half, reached, first, end, today, locale, words } = state;
	const closed = readable(state.unavailable);
	const free = freeAround(state, closed);
	// The value, or between two presses, the range the second one would make.
	const canReach = reached && !reasonFor(reached, state, closed) && !isOutside(reached, free);
	const picked = half ? ordered(half, canReach ? reached : half) : chosenRange(value, range);
	const places = {
		single: half ? words.rangeStart : words.selected,
		start: words.rangeStart,
		middle: words.inRange,
		end: words.rangeEnd,
	};
	const days: Record<string, DayState> = {};
	for (let date = first; date < end; date = addDays(date, 1)) {
		const place = placeIn(date, picked);
		const reason = reasonFor(date, state, closed);
		const states = [
			longDate(date, locale),
			date === today && words.today,
			place && places[place],
		].filter(Boolean);
		const sentence = reason ?? (isOutside(date, free) && words.newRange);
		days[date] = {
			name: [states.join(", "), sentence].filter(Boolean).join(". "),
			place,
			today: date === today,
			reason,
			booked: !!entryOn(date, closed)?.booked,
		};
	}
	return days;
}

const NO_DAY: DayState = { name: "", today: false, booked: false };

/** A day's state, which a cell outside the month has none of. */
export const dayOn = (days: Record<string, DayState>, date: string): DayState =>
	days[date] ?? NO_DAY;

/**
 * The one day `Tab` reaches: the first of these in sight. An old booking past a limit still has it.
 * With none in sight, it's the first day shown.
 */
export function tabStop(state: CalendarState): string {
	const { value, range, focused, half, today, first, min, max } = state;
	const chosen = chosenRange(value, range);
	const own = [focused, half, chosen?.start ?? "", chosen?.end ?? ""];
	const reachable = [today, first && withinLimits(first, min, max)].filter(
		(date) => date && date === withinLimits(date, min, max),
	);
	return [...own, ...reachable].find((date) => isShown(date, state)) ?? first;
}

/** The line under the days, about the day with focus. */
export function messageFor(state: CalendarState): string {
	const { half, focused, words } = state;
	const date = isShown(focused, state) ? focused : "";
	const closed = readable(state.unavailable);
	const reason = date && reasonFor(date, state, closed);
	if (reason || !half) {
		return reason || "";
	}
	return date && isOutside(date, freeAround(state, closed)) ? words.newRange : words.pickEnd;
}

/** What a press on a day does. */
interface Press {
	/** The first end of a range, from now on. */
	half: string;
	/** The new value, when it changes. */
	value?: string | DateRange;
	/** What people hear, or `""`. */
	say: string;
}

export function pressDay(date: string, state: CalendarState): Press {
	const { value, range, half, locale, readonly, words } = state;
	const closed = readable(state.unavailable);
	const reason = reasonFor(date, state, closed);
	if (reason || readonly) {
		return { half, say: reason ?? "" };
	}
	const isNew = (next: string | DateRange) => valueKey(next, range) !== valueKey(value, range);
	if (!range) {
		return {
			half,
			value: isNew(date) ? date : undefined,
			say: `${longDate(date, locale)}, ${words.selected}`,
		};
	}
	if (!half || isOutside(date, freeAround(state, closed))) {
		return {
			half: date,
			say: `${longDate(date, locale)}, ${words.rangeStart}. ${words.pickEnd}`,
		};
	}
	const next = ordered(half, date);
	return {
		half: "",
		value: isNew(next) ? next : undefined,
		say: `${longRange(next.start, next.end, locale)}, ${words.selected}`,
	};
}

/** An option of the two selects. Its value is the first day of its month or its year. */
export interface CalendarOption {
	value: string;
	label: string;
	disabled: boolean;
}

type Caption = NonNullable<CalendarBaseProps["caption"]>;

/** The months of the year shown, with those past a limit disabled. */
export function monthOptions(
	caption: Caption,
	first: string,
	min: string | undefined,
	max: string | undefined,
	locale: string,
): Array<CalendarOption> {
	const limits = limitsOf(min, max);
	return (caption === "select" && first ? monthsOfYear(first, locale) : []).map((start) => ({
		value: start,
		label: monthName(start, locale),
		disabled: start > limits.end || nextMonth(start, locale) <= limits.start,
	}));
}

/** How far the select of years goes with no limit, in days: about a hundred years each way. */
const CENTURY = 36_525;

/** The years between the limits. The one shown is always in the list, past a limit too. */
export function yearOptions(
	caption: Caption,
	first: string,
	min: string | undefined,
	max: string | undefined,
	locale: string,
): Array<CalendarOption> {
	const start = yearShown(first, locale);
	if (caption !== "select" || !start) {
		return [];
	}
	const limits = limitsOf(min, max);
	const from = isDate(min) ? limits.start : clamp(addDays(start, -CENTURY), EARLIEST, LATEST);
	const to = isDate(max) ? limits.end : clamp(addDays(start, CENTURY), EARLIEST, LATEST);
	return yearsBetween(from < start ? from : start, to > start ? to : start, locale).map((year) => ({
		value: year,
		label: yearName(year, locale),
		disabled: false,
	}));
}

/** The option of the year shown. */
export const yearShown = (first: string, locale: string) =>
	first ? (monthsOfYear(first, locale)[0] ?? "") : "";

/** The month to show in the year that starts at `year`: the same one, or the one in its place where a leap month has none. */
export function monthInYear(year: string, { first, min, max, locale }: CalendarState): string {
	const name = monthName(first, locale);
	const options = monthsOfYear(year, locale);
	const place = monthsOfYear(first, locale).indexOf(first);
	const same = options.find((start) => monthName(start, locale) === name) ?? options[place];
	const limits = limitsOf(min, max);
	return clamp(same ?? year, monthStart(limits.start, locale), monthStart(limits.end, locale));
}

/** What's wrong with how a Calendar is set up, for its author, one message for each. */
export function calendarProblems(
	{ value, range, min, max, unavailable }: CalendarState,
	month: string,
	today: string | undefined,
	named: boolean,
): Array<string> {
	const problems: Array<string> = [];
	if (!named) {
		problems.push(
			"has no name, so screen readers can't say what its date is for: give it a label, or ariaLabelledby.",
		);
	}
	const dates: Array<[string, string | undefined]> = [
		["month", month],
		["min", min],
		["max", max],
		["today", today],
	];
	for (const [name, date] of dates) {
		if (date && !isDate(date)) {
			problems.push(`can't read ${name}="${String(date)}": write a real date as YYYY-MM-DD.`);
		}
	}
	if (isDate(min) && isDate(max) && min > max) {
		problems.push(`has a min, ${min}, after its max, ${max}, so nobody can pick a day.`);
	}
	if (readable(unavailable).length < (unavailable?.length ?? 0)) {
		problems.push(
			"left out an entry of unavailable whose start or end isn't a real date as YYYY-MM-DD.",
		);
	}
	if (value && !chosenRange(value, range)) {
		const shape = range ? "{ start, end }, with start the earlier date," : "one date";
		problems.push(`can't read its value, ${JSON.stringify(value)}: pass ${shape} as YYYY-MM-DD.`);
	}
	return problems;
}
