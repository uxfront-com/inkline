/**
 * What the Date Picker shows and sends, worked out from its texts and its props, with no framework
 * and no page in it. The server and every target run it, Astro included.
 *
 * `fieldView` answers everything at once, so what people see, what stops the form and what the form
 * sends always come from the same reading.
 */
import { addDays, clamp, isDate, longDate, longRange, weekdayOf } from "../calendar/dates";
import { pressDay, withinLimits, wordsFor } from "../calendar/state";
import type { CalendarState } from "../calendar/state.ts";
import type { DateRange, UnavailableDates } from "../calendar/types.ts";
import { fieldText, readDate } from "./parse";
import type { DatePickerBaseProps, DatePickerLabels } from "./types.ts";

type DateValue = string | DateRange;

/** Its day is past the 12th, so it shows which number is the day. */
const EXAMPLE = "2026-12-31";
const NONE: DateRange = { start: "", end: "" };

const ENGLISH: Omit<DatePickerLabels, keyof ReturnType<typeof wordsFor>> = {
	open: "Choose date",
	change: "Change date, {date}",
	close: "Close",
	start: "Start date",
	end: "End date",
	example: "For example, {date}",
	notDate: "Enter a real date, like {date}",
	tooEarly: "Enter {date} or later",
	tooLate: "Enter {date} or earlier",
	endFirst: "Enter an end date on or after the start date",
	crosses: "Some of these dates are unavailable",
	missingStart: "Enter a start date",
	missingEnd: "Enter an end date",
};

export const labelsFor = (labels: Partial<DatePickerLabels> | undefined): DatePickerLabels => ({
	...ENGLISH,
	...wordsFor(labels),
	...labels,
});

const fill = (sentence: string, date: string) => sentence.replace("{date}", () => date);

/** The value as two ends, with `""` for one that isn't there. One of the wrong shape counts as none. */
export function endsOf(value: DateValue | undefined, range: boolean): DateRange {
	if (typeof value === "string") {
		return !range && isDate(value) ? { start: value, end: "" } : NONE;
	}
	return range && value
		? {
				start: isDate(value.start) ? value.start : "",
				end: isDate(value.end) ? value.end : "",
			}
		: NONE;
}

/** The two ends as text, which is the same for two values that are equal. */
export const keyOf = ({ start, end }: DateRange) => `${start}/${end}`;

/** A range of its own, since a page can change the one it holds in place. */
export const copyOf = (value: DateValue): DateValue =>
	typeof value === "string" ? value : { ...value };

/** The two ends as a value, which is `""` for none. */
const valueFrom = (ends: DateRange, range: boolean): DateValue =>
	range && ends.start ? { ...ends } : ends.start;

/** Whether the two ends make a whole value, and not half a range or one that ends before it starts. */
const isWhole = ({ start, end }: DateRange, range: boolean) =>
	!!start && (!range || (!!end && start <= end));

/** The value once it's whole, or else `""`, since the Calendar can't show half a range. */
export function wholeOf(value: DateValue, range: boolean): DateValue {
	const ends = endsOf(value, range);
	return isWhole(ends, range) ? valueFrom(ends, range) : "";
}

/** The props a reading depends on. */
export interface FieldRules extends Pick<
	DatePickerBaseProps,
	"min" | "max" | "unavailable" | "acrossUnavailable" | "disabled" | "readonly"
> {
	range: boolean;
	today: string;
	locale: string;
	/** The script has started, and the field is a text field. */
	scripted: boolean;
	words: DatePickerLabels;
}

/** What's in the field, and where people are in it. */
export interface FieldEntry {
	value: DateValue;
	startText: string;
	endText: string;
	/** The ends people are still typing, which show no error yet. */
	startTyping: boolean;
	endTyping: boolean;
	/** A form was checked with half a range in it, which then says what's missing. */
	checked: boolean;
}

/** One end's text, read. */
interface End {
	/** The date it says, a refused one too. */
	date: string;
	/** What's wrong with it, or `""`. */
	problem: string;
}

export interface FieldView {
	/** What's wrong at each end, whether or not it shows yet. */
	startProblem: string;
	endProblem: string;
	/** Whether a range has only one of its ends. */
	half: boolean;
	/** The error each input shows, or `""`. */
	startError: string;
	endError: string;
	/** What stops the form at each input, for `setCustomValidity`. */
	stops: Array<string>;
	/** What the form sends. */
	sent: DateRange;
	/** The value the field holds, which is `""` while it isn't one people may pick. */
	value: DateValue;
	/** Each text in its usual form, or as people wrote it while it's refused. */
	startText: string;
	endText: string;
	/** The line under the field. */
	message: string;
	buttonName: string;
	/** A date in the month the calendar opens on. */
	month: string;
}

/** A limit that isn't a date is none, as on the Calendar. */
const limitsOf = ({ today, min, max }: FieldRules) => ({
	today,
	min: isDate(min) ? min : undefined,
	max: isDate(max) ? max : undefined,
});

/** The Calendar's state around one day, to ask it what a press there does. */
const calendarAround = (date: string, rules: FieldRules): CalendarState => ({
	value: "",
	range: false,
	half: "",
	reached: "",
	focused: "",
	first: date,
	end: date,
	min: rules.min,
	max: rules.max,
	unavailable: rules.unavailable,
	acrossUnavailable: true,
	today: rules.today,
	locale: rules.locale,
	readonly: false,
	disabled: false,
	words: rules.words,
});

/** Reads one end. A typed date obeys what a pressed one does. */
function readEnd(text: string, rules: FieldRules): End {
	if (!text.trim()) {
		return { date: "", problem: "" };
	}
	const { locale, words } = rules;
	const limits = limitsOf(rules);
	const date = readDate(text, locale, limits);
	if (!date) {
		return { date: "", problem: fill(words.notDate, fieldText(EXAMPLE, locale)) };
	}
	if (limits.min && date < limits.min) {
		return { date, problem: fill(words.tooEarly, fieldText(limits.min, locale)) };
	}
	if (limits.max && date > limits.max) {
		return { date, problem: fill(words.tooLate, fieldText(limits.max, locale)) };
	}
	const press = pressDay(date, calendarAround(date, rules));
	return { date, problem: press.value === undefined ? press.say || words.unavailable : "" };
}

/** Whether an entry closes any day from one date to another. A range can be centuries long, so it walks a week at most. */
function closes({ start, end = start, weekdays }: UnavailableDates, from: string, to: string) {
	if ([start, end].some((date) => date !== undefined && !isDate(date))) {
		return false;
	}
	const first = start && start > from ? start : from;
	const last = end && end < to ? end : to;
	if (first > last || !weekdays) {
		return first <= last;
	}
	return Array.from({ length: 7 }, (_, index) => addDays(clamp(first, from, to), index)).some(
		(date) => date <= last && weekdays.includes(weekdayOf(date)),
	);
}

/** What's wrong with the two ends together, once each is right alone. */
function pairProblem(start: End, end: End, rules: FieldRules): string {
	if (!start.date || !end.date || start.problem || end.problem) {
		return "";
	}
	if (end.date < start.date) {
		return rules.words.endFirst;
	}
	const crosses =
		!rules.acrossUnavailable &&
		(rules.unavailable ?? []).some((dates) => closes(dates, start.date, end.date));
	return crosses ? rules.words.crosses : "";
}

function inWords({ start, end }: DateRange, locale: string): string {
	if (start && end) {
		return start <= end ? longRange(start, end, locale) : "";
	}
	return start || end ? longDate(start || end, locale) : "";
}

/** Everything the field shows, holds and sends, for what's in it now. */
export function fieldView(entry: FieldEntry, rules: FieldRules): FieldView {
	const { startText, endText, startTyping, endTyping, checked } = entry;
	const { range, locale, words, scripted } = rules;
	// People can't change it, so there's nothing for them to fix.
	const locked = rules.disabled || rules.readonly;
	const start = readEnd(startText, rules);
	const end = readEnd(range ? endText : "", rules);
	const pair = pairProblem(start, end, rules);
	const hasStart = !!startText.trim();
	const hasEnd = range && !!endText.trim();
	const missingStart = hasEnd && !hasStart ? words.missingStart : "";
	const missingEnd = range && hasStart && !hasEnd ? words.missingEnd : "";
	const right = !!start.date && !start.problem && (!range || (!!end.date && !end.problem && !pair));
	const read = right ? { start: start.date, end: end.date } : NONE;

	const showsErrors = scripted && !locked;
	const startError = showsErrors
		? (!startTyping && start.problem) || (checked && missingStart) || ""
		: "";
	const endError = showsErrors
		? (!endTyping && end.problem) ||
			(!startTyping && !endTyping && pair) ||
			(checked && missingEnd) ||
			""
		: "";

	const held = endsOf(entry.value, range);
	const whole = isWhole(held, range);
	// The value while the field shows it, one the page set past a limit too, or else what the text says.
	const shown =
		startText === fieldText(held.start, locale) &&
		(!range || endText === fieldText(held.end, locale));
	// The ends that are right alone, which the value doesn't have until both are.
	const typed = {
		start: startTyping || start.problem ? "" : start.date,
		end: endTyping || end.problem ? "" : end.date,
	};
	const said = inWords(keyOf(held) === keyOf(NONE) ? typed : held, locale);
	return {
		startProblem: start.problem,
		endProblem: end.problem || pair,
		half: !!(missingStart || missingEnd),
		startError,
		endError,
		stops: locked ? ["", ""] : [start.problem || missingStart, end.problem || pair || missingEnd],
		sent: shown ? held : read,
		value: valueFrom(read, range),
		startText: start.date && !start.problem ? fieldText(start.date, locale) : startText,
		endText: end.date && !end.problem && !pair ? fieldText(end.date, locale) : endText,
		// Nothing would keep it right before the script, once people change the native field.
		message: scripted
			? startError || endError || said || fill(words.example, fieldText(EXAMPLE, locale))
			: "",
		buttonName: whole ? fill(words.change, inWords(held, locale)) : words.open,
		month:
			(whole && held.start) ||
			typed.start ||
			typed.end ||
			(rules.today && withinLimits(rules.today, rules.min, rules.max)),
	};
}

/** The field with a value in it that the page set, whose errors show at once. */
export function entryFor(value: DateValue, range: boolean, locale: string): FieldEntry {
	const { start, end } = endsOf(value, range);
	return {
		value,
		startText: fieldText(start, locale),
		endText: fieldText(end, locale),
		startTyping: false,
		endTyping: false,
		checked: false,
	};
}

/**
 * The field after a key in one end, `0` for the start. An error that's already there stays until the
 * text is right, and a new one waits.
 */
export function typed(
	entry: FieldEntry,
	rules: FieldRules,
	index: number,
	text: string,
): FieldEntry {
	const before = fieldView(entry, rules);
	const next = index === 0 ? { ...entry, startText: text } : { ...entry, endText: text };
	const after = fieldView(next, rules);
	next.checked = entry.checked && after.half;
	if (index === 0) {
		next.startTyping = entry.startTyping || !before.startProblem || !after.startProblem;
	} else {
		next.endTyping = entry.endTyping || !before.endProblem || !after.endProblem;
	}
	return next;
}

/** The field once people have left one end. */
export const left = (entry: FieldEntry, index: number): FieldEntry =>
	index === 0 ? { ...entry, startTyping: false } : { ...entry, endTyping: false };

export const isTyping = (entry: FieldEntry, index: number) =>
	(index === 0 && entry.startTyping) || (index === 1 && entry.endTyping);

/**
 * The field in a new language. The same text can be another date there, so each is written again from
 * the date it was. Text that never was one stays.
 */
export function translated(entry: FieldEntry, before: string, rules: FieldRules): FieldEntry {
	const held = endsOf(entry.value, rules.range);
	const write = (text: string, date: string) => {
		const known = text === fieldText(date, before) ? date : readDate(text, before, limitsOf(rules));
		return known ? fieldText(known, rules.locale) : text;
	};
	return {
		...entry,
		startText: write(entry.startText, held.start),
		endText: write(entry.endText, held.end),
	};
}

/** The Calendar has three of the field's five sizes. */
export function calendarSize(size: DatePickerBaseProps["size"]): "sm" | "md" | "lg" {
	if (size === "xs" || size === "sm") {
		return "sm";
	}
	return size === "lg" || size === "xl" ? "lg" : "md";
}

export const joinIds = (...ids: Array<string | undefined>) => ids.filter(Boolean).join(" ");

/** One Calendar for each time the popup closes, so a half-picked range never outlives it. */
// `round` is unknown to a slot's fill, whose props Unframework's JSX types don't carry.
export const roundsOf = (round: unknown) => [{ id: `calendar-${String(round)}` }];

/** What a developer got wrong, for a warning in development. */
export function datePickerProblems(
	value: DateValue,
	props: Pick<DatePickerBaseProps, "min" | "max" | "today"> & { range: boolean },
	named: boolean,
): Array<string> {
	const { min, max, today, range } = props;
	const problems: Array<string> = [];
	if (!named) {
		problems.push(
			range
				? "has no name for its two dates. Give it an ariaLabel, or point ariaLabelledby at its label."
				: "has no name. Give it a <label for>, or put it in a Field.",
		);
	}
	const unread = Object.entries({ min, max, today }).filter(([, date]) => date && !isDate(date));
	for (const [prop, date = ""] of unread) {
		problems.push(`can't read ${prop}="${date}". Write a real date as YYYY-MM-DD.`);
	}
	if (isDate(min) && isDate(max) && min > max) {
		problems.push(`has a min, ${min}, after its max, ${max}, so no date is right.`);
	}
	const given = typeof value === "string" ? [value] : [value.start, value.end];
	const isShape = !value || (typeof value === "string") !== range;
	if (!isShape || given.some((date) => date && !isDate(date))) {
		problems.push(
			`can't read its value, ${JSON.stringify(value)}. Pass ${range ? "{ start, end }" : "one date"} as YYYY-MM-DD.`,
		);
	}
	return problems;
}
