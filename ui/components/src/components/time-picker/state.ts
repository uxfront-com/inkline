/**
 * What the Time Picker shows, holds and sends, for what's in it now: the error, the line under the
 * field, the time the form gets and the list's times. It's pure, so `ITimePickerBase` reads one view
 * and holds only what people typed.
 */
import { fieldText, inWords, isTime, minutesOf, readTime, timeOf, timesLike } from "./parse";
import type { TimePickerBaseProps, TimePickerLabels, UnavailableTimes } from "./types.ts";

const DAY = 24 * 60;
/** It's in the evening, so it shows how the language writes one. */
const EXAMPLE = "21:30";
const DEFAULT_INTERVAL = 30;

const ENGLISH: TimePickerLabels = {
	open: "Show times",
	list: "Times",
	example: "For example, {time}",
	notTime: "Enter a real time, like {time}",
	tooEarly: "Enter {time} or later",
	tooLate: "Enter {time} or earlier",
	outside: "Enter a time from {from} to {to}",
	unavailable: "Unavailable",
	result: "{count} time",
	results: "{count} times",
};
export const labelsFor = (labels?: Partial<TimePickerLabels>): TimePickerLabels => ({
	...ENGLISH,
	...labels,
});
const fill = (sentence: string, values: Record<string, string>) =>
	sentence.replaceAll(/\{(\w+)\}/g, (all, name: string) => values[name] ?? all);
/** What's announced once typing pauses. */
export const countText = (count: number, words: TimePickerLabels) =>
	fill(count === 1 ? words.result : words.results, { count: String(count) });

/** What the page asks of the field, and whether its script runs yet. */
export interface Rules extends Pick<TimePickerBaseProps, "min" | "max" | "unavailable"> {
	interval: number;
	locale: string;
	disabled: boolean;
	readonly: boolean;
	scripted: boolean;
	words: TimePickerLabels;
}
/** What the field holds: the page's value, and the text in it. */
export interface Entry {
	value: string;
	text: string;
	/** People are still typing, so a new error waits. */
	typing: boolean;
}

/** A time the page gave, or nothing for one that isn't `HH:mm`. */
export const realTime = (time: string | undefined) => (isTime(time) ? time : undefined);

/** The minutes from one time to the next one that reads `to`, past midnight when that's tomorrow. */
const minutesUntil = (from: string, to: string) => (minutesOf(to) - minutesOf(from) + DAY) % DAY;

/** The entry that takes a time. Its `end` is free, so a meeting until 16:00 leaves 16:00 open. */
const takenBy = (time: string, unavailable: Array<UnavailableTimes> = []) =>
	unavailable.find(
		({ start, end }) =>
			isTime(start) &&
			(time === start || (isTime(end) && minutesUntil(start, time) < minutesUntil(start, end))),
	);
/** Why people can't pick a time, or `""`. */
function reasonFor(time: string, { unavailable, words }: Rules) {
	const taken = takenBy(time, unavailable);
	return taken ? taken.reason || words.unavailable : "";
}

/** What's wrong with a real time, or `""`. A typed time obeys what a picked one does. */
function problemWith(time: string, rules: Rules): string {
	const { locale, words } = rules;
	const [min, max] = [realTime(rules.min), realTime(rules.max)];
	const show = (each: string) => fieldText(each, locale);
	const isPastMidnight = !!min && !!max && min > max;
	if (isPastMidnight && time < min && time > max) {
		return fill(words.outside, { from: show(min), to: show(max) });
	}
	if (!isPastMidnight && min && time < min) {
		return fill(words.tooEarly, { time: show(min) });
	}
	if (!isPastMidnight && max && time > max) {
		return fill(words.tooLate, { time: show(max) });
	}
	return reasonFor(time, rules);
}

/** The times from `min` to `max`, some minutes apart, past midnight too. */
function listTimes({ min, max }: Rules, interval: number) {
	const from = realTime(min) ?? "00:00";
	const count = Math.floor(minutesUntil(from, realTime(max) ?? "23:59") / interval) + 1;
	return Array.from({ length: count }, (_, index) =>
		timeOf((minutesOf(from) + index * interval) % DAY),
	);
}
const isInterval = (interval: number) => Number.isInteger(interval) && interval > 0;
/** Every time of the list, before typing narrows it. */
const allTimes = (rules: Rules) =>
	listTimes(rules, isInterval(rules.interval) ? rules.interval : DEFAULT_INTERVAL);

/** A time the field takes, or `""` when they're all taken. People type what an example says. */
function exampleFor(rules: Rules) {
	const isFree = (time: string) => !problemWith(time, rules);
	const time = isFree(EXAMPLE)
		? EXAMPLE
		: // Not `findLast`, which isn't in the library Angular's package is typed with.
			(allTimes(rules).reverse().find(isFree) ?? listTimes(rules, 1).find(isFree) ?? "");
	return fieldText(time, rules.locale);
}

/** What the text says, whether or not people are done typing: the time, a refused one too, and what's wrong. */
function read(text: string, rules: Rules) {
	if (!text.trim()) {
		return { time: "", problem: "" };
	}
	const time = readTime(text, rules.locale, (each) => !problemWith(each, rules));
	if (time) {
		return { time, problem: problemWith(time, rules) };
	}
	const example = exampleFor(rules);
	return {
		time: "",
		problem: example ? fill(rules.words.notTime, { time: example }) : rules.words.unavailable,
	};
}

/** Everything the component draws from what's in the field. */
export function fieldView({ value, text, typing }: Entry, rules: Rules) {
	const { locale, scripted, words } = rules;
	/** Nothing to fix in a field people can't change. */
	const isLocked = rules.disabled || rules.readonly;
	const { time, problem } = read(text, rules);
	const held = realTime(value) ?? "";
	const right = problem ? "" : time;
	const sent = held && text === fieldText(held, locale) ? held : right;
	const error = scripted && !isLocked && !typing ? problem : "";
	const said = typing ? "" : inWords(sent, locale);
	const example = scripted && !error && !said ? exampleFor(rules) : "";
	const line = error || said || (example && fill(words.example, { time: example }));
	return {
		/** The time the text says, a refused one too. */
		time,
		/** What's wrong now, which waits while people type. */
		problem,
		/** What shows as wrong. */
		error,
		/** What stops the form, as people type too. */
		stop: isLocked ? "" : problem,
		/** What the form sends: the page's value while the field shows it, past a limit too, or what the text says. */
		sent,
		/** The time people may pick that the text says, or `""`. */
		right,
		/** The text as the language writes it. Text that's refused stays as people wrote it. */
		text: right ? fieldText(right, locale) : text,
		/** One thing at a time. Nothing would keep it right before the script, once people change the native field. */
		message: scripted ? line : "",
	};
}

/** What the field holds for a value the page set. */
export const entryFor = (value: string, locale: string): Entry => ({
	value,
	text: fieldText(value, locale),
	typing: false,
});
/** After a key. An error that's already there stays until the text is right. A new one waits. */
export function typed(entry: Entry, rules: Rules, text: string): Entry {
	const next = { ...entry, text };
	const stays = !!fieldView(entry, rules).error && !!fieldView(next, rules).problem;
	return { ...next, typing: !stays };
}
/**
 * The text in another language, written again from its time, a refused one too, since the same text
 * can be another time there, or none. Text that never was a time stays.
 */
export function translated(entry: Entry, before: string, rules: Rules): Entry {
	const time = readTime(entry.text, before, (each) => !problemWith(each, rules));
	return time ? { ...entry, text: fieldText(time, rules.locale) } : entry;
}

/** The list's times, each with its text and why it's taken. `whole` leaves out what people typed. */
export function timesFor({ text, typing }: Entry, rules: Rules, whole: boolean) {
	const times = allTimes(rules);
	const left = typing && text.trim() && !whole ? timesLike(text, times, rules.locale) : times;
	return left.map((time) => ({
		time,
		text: fieldText(time, rules.locale),
		reason: reasonFor(time, rules),
	}));
}
/** The time a list opens at: the one asked for, or the next one it has, or its first. */
export function startOf(times: Array<{ time: string }>, asked: string | undefined) {
	const first = times[0]?.time;
	if (first === undefined) {
		return "";
	}
	const near = realTime(asked) ?? first;
	return (
		times.find(({ time }) => minutesUntil(first, time) >= minutesUntil(first, near))?.time ?? first
	);
}

export const optionId = (id: string, time: string) => `${id}-option-${time.replace(":", "")}`;
/** The id of the highlighted option, while the list has it. */
export const activeId = (id: string, active: string, times: Array<{ time: string }>) =>
	times.some(({ time }) => time === active) ? optionId(id, active) : undefined;
export const joinIds = (...ids: Array<string | undefined>) => ids.filter(Boolean).join(" ");

/** What a developer got wrong, for the console in development. */
export function timePickerProblems(
	value: string,
	props: Pick<TimePickerBaseProps, "min" | "max" | "openAt" | "unavailable"> & {
		interval: number;
	},
	named: boolean,
): Array<string> {
	const { min, max, openAt, unavailable = [], interval } = props;
	const given: Array<[what: string, time: string | undefined]> = [
		["value", value],
		["min", min],
		["max", max],
		["openAt", openAt],
		...unavailable.flatMap(({ start, end }): typeof given => [
			["unavailable start", start],
			["unavailable end", end],
		]),
	];
	return [
		...(named ? [] : ["has no name. Give it a <label for>, or put it in a Field."]),
		...given.flatMap(([what, time]) =>
			time && !realTime(time)
				? [`can't read its ${what}, "${time}". Write a real time as HH:mm, like 09:30.`]
				: [],
		),
		...(isInterval(interval)
			? []
			: [`can't use an interval of ${interval}. Pass a whole number of minutes above 0.`]),
	];
}
