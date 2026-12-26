/**
 * Reads a date people typed, and writes one the way the language does. `Intl` has the order, the
 * digits, the month names and the calendar system, so there's no format to set and no library.
 *
 * It reads the Gregorian, Buddhist, Persian, Umm al-Qura, Ethiopic and Indian calendars. The Hebrew,
 * Japanese-era and Chinese ones aren't supported.
 */
import {
	addDays,
	EARLIEST,
	isDate,
	LATEST,
	monthsOfYear,
	nextMonth,
	yearName,
} from "../calendar/dates";

type Part = "year" | "month" | "day";
const PARTS: ReadonlyArray<string> = ["year", "month", "day"] satisfies Array<Part>;

const NUMERIC: Intl.DateTimeFormatOptions = { year: "numeric", month: "numeric", day: "numeric" };
const LONG: Intl.DateTimeFormatOptions = {
	year: "numeric",
	month: "long",
	day: "numeric",
	weekday: "long",
};

const DAY = 86_400_000;
const YEAR = 365 * DAY;
const stamp = (date: string) => Date.parse(`${date}T00:00:00Z`);
const inReach = (date: string) => date >= EARLIEST && date <= LATEST;

// Making a formatter is slow, and the text is read on each key.
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(locale: string, options: Intl.DateTimeFormatOptions) {
	const key = `${locale} ${JSON.stringify(options)}`;
	const made =
		formatters.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
	formatters.set(key, made);
	return made;
}

/** A date as the field shows it, like "12/31/2026", or nothing when it isn't one. */
export const fieldText = (date: string, locale: string) =>
	isDate(date) ? formatter(locale, NUMERIC).format(stamp(date)) : "";

/** A text without what people can't see or tell apart, like full-width digits and direction marks. */
export const clean = (text: string) =>
	text
		.normalize("NFKC")
		.replaceAll(/[\u200E\u200F\u061C]/g, "")
		.toLowerCase();

const wordsIn = (text: string): Array<string> => text.match(/\p{L}[\p{L}\p{M}'’]*/gu) ?? [];

/** Turns the language's own digits into 0 to 9. */
export function toAsciiDigits(text: string, locale: string) {
	const { numberingSystem } = formatter(locale, {}).resolvedOptions();
	const digits = new Intl.NumberFormat(`en-u-nu-${numberingSystem}`, { useGrouping: false });
	return Array.from({ length: 10 }, (_, digit) => digit).reduce(
		(read, digit) => read.replaceAll(digits.format(digit), String(digit)),
		text,
	);
}

/** What a language's dates look like: the order of their numbers, and the words that aren't a month. */
interface Pattern {
	order: Array<Part>;
	fillers: Set<string>;
}

// The endings and the signs people put on a number, which `Intl` may leave out of its own dates.
const ON_NUMBERS = ["st", "nd", "rd", "th", "er", "年", "月", "日", "년", "월", "일"];
// Any week does, since it has every weekday's name.
const WEEK = Array.from({ length: 7 }, (_, index) => stamp(addDays("2026-12-21", index)));

const patterns = new Map<string, Pattern>();
function patternOf(locale: string): Pattern {
	const known = patterns.get(locale);
	if (known) {
		return known;
	}
	const others = [LONG, { ...LONG, month: "short" } satisfies Intl.DateTimeFormatOptions, NUMERIC]
		.flatMap((options) => WEEK.flatMap((day) => formatter(locale, options).formatToParts(day)))
		// Vietnamese numbers its months in words too, like "tháng 12".
		.filter(({ type, value }) => type !== "month" || /\p{Nd}/u.test(value));
	const pattern: Pattern = {
		order: formatter(locale, NUMERIC)
			.formatToParts(WEEK[0])
			.map(({ type }) => type)
			.filter((type): type is Part => PARTS.includes(type)),
		fillers: new Set([...ON_NUMBERS, ...others.flatMap(({ value }) => wordsIn(clean(value)))]),
	};
	patterns.set(locale, pattern);
	return pattern;
}

const isGregorian = (locale: string) =>
	["gregory", "iso8601"].includes(formatter(locale, {}).resolvedOptions().calendar);

/** The year a date is in, as the language's calendar counts it: 1405 in Persian for the end of 2026. */
const yearOf = (date: string, locale: string) =>
	Number(/\d+/.exec(toAsciiDigits(clean(yearName(date, locale)), locale))?.[0]);

/** Any date in a year of the language's calendar, found by stepping there from today. */
function dateInYear(asked: number, today: string, locale: string) {
	let date = today;
	for (let tries = 0; tries < 12; tries++) {
		const year = yearOf(date, locale);
		if (year === asked) {
			return date;
		}
		const time = stamp(date) + Math.round((asked - year) * 360) * DAY;
		if (!(time >= stamp(EARLIEST) && time <= stamp(LATEST))) {
			return undefined;
		}
		date = new Date(time).toISOString().slice(0, 10);
	}
	return undefined;
}

/** The names a month goes by, long and short, alone and beside a day, since some languages change them. */
function namesOf(start: string, locale: string) {
	const styles = (["long", "short"] as const).flatMap((month) => [
		{ month },
		{ month, day: "numeric" as const },
	]);
	const { fillers } = patternOf(locale);
	return styles.flatMap((options) => {
		const parts = formatter(locale, options).formatToParts(stamp(start));
		// Hebrew joins a word to the month, so the whole text has the name as people write it.
		const texts = [
			parts.find(({ type }) => type === "month")?.value ?? "",
			parts.map(({ value }) => value).join(""),
		];
		return texts.map((text) =>
			wordsIn(clean(text))
				.filter((word) => !fillers.has(word))
				.join(" "),
		);
	});
}

/** The first day of the month a word names, or nothing when it could be two of them, like "ju". */
function monthNamed(name: string, months: Array<string>, locale: string) {
	const named = months.map((start) => ({ start, names: namesOf(start, locale).filter(Boolean) }));
	const whole = named.filter(({ names }) => names.includes(name));
	const begun = named.filter(
		({ names }) => name.length > 2 && names.some((full) => full.startsWith(name)),
	);
	const found = whole.length ? whole : begun;
	return found.length === 1 ? found[0]?.start : undefined;
}

/** The numbers of a date typed with nothing between them, like `12312026`, or the numbers as they are. */
function split(numbers: Array<string>, order: Array<Part>) {
	const [run = ""] = numbers;
	if (numbers.length !== 1 || (run.length !== 8 && run.length !== 6)) {
		return numbers;
	}
	const widthOf = (part: Part) => (part === "year" ? run.length - 4 : 2);
	return order.map((part, index) => {
		const from = order.slice(0, index).reduce((width, before) => width + widthOf(before), 0);
		return run.slice(from, from + widthOf(part));
	});
}

/** What today is, for a year of two digits, and the limits it's read inside of first. */
export interface ReadingLimits {
	today: string;
	min?: string;
	max?: string;
}

const closestTo = (today: string, dates: Array<string>) =>
	dates.reduce<string | undefined>(
		(best, date) =>
			best !== undefined &&
			Math.abs(stamp(best) - stamp(today)) <= Math.abs(stamp(date) - stamp(today))
				? best
				: date,
		undefined,
	);

/**
 * The date some text says, as `YYYY-MM-DD`, or nothing. A date that doesn't exist, like February 30,
 * is nothing too, and never the day after.
 */
export function readDate(typed: string, locale: string, limits: ReadingLimits): string | undefined {
	const text = toAsciiDigits(clean(typed), locale).trim();
	if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(text)) {
		// `2026-12-31` is what people paste, in every language. `1405-10-10` is most likely a year of the
		// language's own calendar, since it's centuries away in this one.
		const iso = readWith(text, "en-CA", limits);
		if (isGregorian(locale) || (iso && Math.abs(stamp(iso) - stamp(limits.today)) < 100 * YEAR)) {
			return iso;
		}
	}
	return readWith(text, locale, limits);
}

function readWith(text: string, locale: string, { today, min, max }: ReadingLimits) {
	const { order, fillers } = patternOf(locale);
	const name = wordsIn(text)
		.filter((word) => !fillers.has(word))
		.join(" ");
	const parts = name ? order.filter((part) => part !== "month") : [...order];
	const found: Array<string> = text.match(/\d+/g) ?? [];
	const numbers = name ? found : split(found, order);
	if (numbers.length !== parts.length) {
		return undefined;
	}
	// Four digits are the year, wherever they are. A month's number then comes before the day's.
	if ((numbers[0]?.length ?? 0) > 2 && parts[0] !== "year") {
		parts.splice(
			0,
			parts.length,
			...(name ? (["year", "day"] as const) : (["year", "month", "day"] as const)),
		);
	} else if (name && (numbers[1]?.length ?? 0) > 2) {
		parts.splice(0, parts.length, "day", "year");
	}
	const at = (part: Part) => numbers[parts.indexOf(part)] ?? "";
	const [year, month, day] = [at("year"), at("month"), at("day")];
	if (![2, 4].includes(year.length) || day.length > 2 || month.length > 2) {
		return undefined;
	}

	/** The date in a whole year, when that year has it. */
	function dateIn(full: number) {
		const inYear = isGregorian(locale)
			? `${String(full).padStart(4, "0")}-06-15`
			: dateInYear(full, today, locale);
		if (!inYear || !isDate(inYear) || !inReach(inYear)) {
			return undefined;
		}
		const months = monthsOfYear(inYear, locale);
		const start = name ? monthNamed(name, months, locale) : months[Number(month) - 1];
		if (!start || Number(day) < 1) {
			return undefined;
		}
		const date = addDays(start, Number(day) - 1);
		return date < nextMonth(start, locale) && inReach(date) ? date : undefined;
	}

	if (year.length === 4) {
		return dateIn(Number(year));
	}
	// The closest year to today that ends in the two digits, inside the limits when one is.
	const century = Math.floor(yearOf(today, locale) / 100);
	const near = [century - 1, century, century + 1].flatMap(
		(hundreds) => dateIn(hundreds * 100 + Number(year)) ?? [],
	);
	const allowed = near.filter((date) => (!min || date >= min) && (!max || date <= max));
	return closestTo(today, allowed.length ? allowed : near);
}
