/**
 * Reads a time people typed, and writes one the way its language does. `Intl` has the clock, the
 * digits and the words for AM and PM, so there's no format to set and no library. Every formatter is
 * in UTC, so the page's own time zone never moves a time.
 */
import { clean, toAsciiDigits } from "../date-picker/parse";

const HOUR = 60;
const TIME = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

/** Whether some text is a time as Inkline takes it, `HH:mm` on a 24-hour clock. */
export const isTime = (time: string | undefined): time is string => !!time && TIME.test(time);
/** The minutes from midnight to a time. */
export const minutesOf = (time: string) => Number(time.slice(0, 2)) * HOUR + Number(time.slice(3));
/** The time some minutes after midnight, below a whole day. */
export const timeOf = (minutes: number) =>
	[Math.floor(minutes / HOUR), minutes % HOUR]
		.map((part) => String(part).padStart(2, "0"))
		.join(":");

// Making a formatter is slow, and the text is read on each key.
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(locale: string, options: Intl.DateTimeFormatOptions) {
	const key = `${locale} ${JSON.stringify(options)}`;
	const made =
		formatters.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
	formatters.set(key, made);
	return made;
}

const SHORT: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
const stamp = (time: string) => Date.parse(`2026-01-01T${time}:00Z`);

/** Whether the language writes AM and PM. */
const hasPeriods = (locale: string) =>
	["h11", "h12"].includes(formatter(locale, SHORT).resolvedOptions().hourCycle ?? "");
/** `h11` writes noon as 0:00 PM and `h24` writes midnight as 24:00, which the field couldn't read back. */
const clockOf = (locale: string): Intl.DateTimeFormatOptions => ({
	...SHORT,
	hourCycle: hasPeriods(locale) ? "h12" : "h23",
});

/** `Intl` puts narrow and no-break spaces in a time, which nobody types. */
const write = (time: string, locale: string, options: Intl.DateTimeFormatOptions) =>
	isTime(time)
		? formatter(locale, options)
				.format(stamp(time))
				.replaceAll(/[\u00A0\u202F]/g, " ")
		: "";

/** A time as the field shows it, like "9:30 PM", or nothing when it isn't one. */
export const fieldText = (time: string, locale: string) => write(time, locale, clockOf(locale));
/** A time with its part of the day in words, like "9:30 at night", which shows a wrong AM or PM. */
export const inWords = (time: string, locale: string) =>
	write(time, locale, { ...SHORT, dayPeriod: "long", hourCycle: "h12" });

const WORD = /\p{L}[\p{L}\p{M}.]*/gu;
/** The words in a text, without the periods of "p.m.". */
const wordsIn = (text: string) => (text.match(WORD) ?? []).map((word) => word.replaceAll(".", ""));

// What people put on an hour or a minute, which `Intl` may leave out of its own times.
const ON_NUMBERS = ["h", "min", "uhr", "時", "分", "时", "点", "點", "시", "분"];

interface Words {
	am: Array<string>;
	pm: Array<string>;
	/** Words around a time that say nothing about it, like "Uhr". */
	fillers: Set<string>;
}
const known = new Map<string, Words>();
function wordsOf(locale: string): Words {
	const had = known.get(locale);
	if (had) {
		return had;
	}
	const partsAt = (time: string, options: Intl.DateTimeFormatOptions) =>
		formatter(locale, options).formatToParts(stamp(time));
	const periodAt = (time: string) => {
		const period = partsAt(time, { ...SHORT, hourCycle: "h12" }).find(
			({ type }) => type === "dayPeriod",
		);
		return wordsIn(clean(period?.value ?? "")).join("");
	};
	const literals = [SHORT, { hour: "numeric" } as const]
		.flatMap((options) => partsAt("21:30", options))
		.filter(({ type }) => type === "literal");
	const words: Words = {
		am: ["am", "a", periodAt("09:30")].filter(Boolean),
		pm: ["pm", "p", periodAt("21:30")].filter(Boolean),
		fillers: new Set([...ON_NUMBERS, ...literals.flatMap(({ value }) => wordsIn(clean(value)))]),
	};
	known.set(locale, words);
	return words;
}

/** The numbers in a text and its word for AM or PM, or nothing when there's anything else in it. */
function partsOf(typed: string, locale: string) {
	const text = toAsciiDigits(clean(typed), locale).trim();
	const { fillers } = wordsOf(locale);
	const rest = text.replaceAll(WORD, " ");
	if (!/^[\s\d:.,]*$/.test(rest)) {
		return undefined;
	}
	return {
		period: wordsIn(text)
			.filter((word) => !fillers.has(word))
			.join(""),
		numbers: rest.match(/\d+/g) ?? [],
		/** People are done with the hour, as in `9:`. */
		isHourDone: /\d\s*[:.,]\s*$/.test(rest),
	};
}

/** The hour on a 24-hour clock, or nothing for one that doesn't exist, like 13 AM. */
function hourWith(hour: number, isPm: boolean) {
	if (hour > 12) {
		return isPm ? hour : undefined;
	}
	if (hour === 0) {
		return isPm ? undefined : 0;
	}
	return (hour % 12) + (isPm ? 12 : 0);
}

/**
 * The time some text says, as `HH:mm`, or nothing. A time that doesn't exist, like 25:00, is nothing
 * too, and never another time.
 *
 * With AM and PM, a time without either is read as written: `2` is 2 AM and `12` is noon. It's the
 * other half of the day only when `allows` refuses the first and takes the second.
 */
export function readTime(
	typed: string,
	locale: string,
	allows: (time: string) => boolean,
): string | undefined {
	const { period = "", numbers = [] } = partsOf(typed, locale) ?? {};
	const [first = ""] = numbers;
	const isRun = numbers.length === 1 && first.length > 2;
	// `930` and `2130` have their minutes in the last two digits.
	const [hours = "", minutes = "00", seconds = "00"] = isRun
		? [first.slice(0, -2), first.slice(-2)]
		: numbers;
	const hour = Number(hours);
	const isReal =
		/^\d{1,2}$/.test(hours) && /^\d{2}$/.test(minutes) && hour < 24 && Number(minutes) < HOUR;
	// HTML may write a time with its seconds, as in `09:30:00`. Any other second would be lost.
	if (!isReal || seconds !== "00" || numbers.length > 3) {
		return undefined;
	}
	const at = (value: number) => timeOf(value * HOUR + Number(minutes));

	if (period) {
		const { am, pm } = wordsOf(locale);
		const isPm = pm.includes(period);
		const read = isPm || am.includes(period) ? hourWith(hour, isPm) : undefined;
		return read === undefined ? undefined : at(read);
	}
	const written = at(hour);
	// A zero in front, as in `02:30`, is how a 24-hour clock writes the morning.
	const hasTwoReadings = hasPeriods(locale) && hour >= 1 && hour <= 12 && !hours.startsWith("0");
	const other = at((hour + 12) % 24);
	return hasTwoReadings && !allows(written) && allows(other) ? other : written;
}

/** The times people could be on their way to typing. `2` is on the way to 2:00, 14:00 and 21:30. */
export function timesLike(typed: string, times: Array<string>, locale: string): Array<string> {
	const { period = "", numbers = [], isHourDone = false } = partsOf(typed, locale) ?? {};
	const [first, second = ""] = numbers;
	if (!first || numbers.length > 2) {
		return [];
	}
	const { am, pm } = wordsOf(locale);
	// `9p` and `9:` have the whole hour, while `9` may go on, as in `930`.
	const hasHour = numbers.length > 1 || isHourDone || (period !== "" && first.length < 3);
	return times.filter((time) => {
		const hour = Number(time.slice(0, 2));
		const minutes = time.slice(3);
		if (period && !(hour < 12 ? am : pm).some((word) => word.startsWith(period))) {
			return false;
		}
		const hours = [String(hour), time.slice(0, 2)];
		if (period || hasPeriods(locale)) {
			hours.push(String(hour % 12 || 12));
		}
		return hasHour
			? hours.includes(first) && minutes.startsWith(second)
			: hours.some((each) => (each + minutes).startsWith(first));
	});
}

/** Whether people could be on their way to typing `time`. */
export const couldMean = (typed: string, time: string, locale: string) =>
	timesLike(typed, [time], locale).length > 0;
