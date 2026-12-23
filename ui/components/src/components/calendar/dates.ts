/**
 * The Calendar's date math. A date is an ISO string, like "2026-12-23", in and out, so it sorts
 * as text and has no time zone to shift it by a day.
 *
 * `Date` stays inside this file, and always in UTC. The months, their names and their digits come
 * from `Intl`, in the locale's own calendar system, so there's no date library to install.
 */
const DAY = 86_400_000;

/** The dates the Calendar goes to. Past them, a year has no plain four digits to write. */
export const EARLIEST = "0101-01-01";
export const LATEST = "9899-12-31";

const stamp = (date: string) => Date.parse(`${date}T00:00:00Z`);
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);

/** Whether a value is a real date, as `YYYY-MM-DD`. "2026-02-30" isn't one. */
export function isDate(value: unknown): value is string {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
		return false;
	}
	const time = stamp(value);
	return !Number.isNaN(time) && iso(time) === value;
}

export const addDays = (date: string, count: number) => iso(stamp(date) + count * DAY);

/** The date, or the limit it's past. */
export function clamp(date: string, min: string, max: string) {
	if (date < min) {
		return min;
	}
	return date > max ? max : date;
}

/** From 1, Monday, to 7, Sunday. */
export const weekdayOf = (date: string) => new Date(stamp(date)).getUTCDay() || 7;

const pad = (part: number, length: number) => String(part).padStart(length, "0");

/** Today where the person is. It's the one date read from the local clock. */
export function localToday() {
	const now = new Date();
	return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1, 2)}-${pad(now.getDate(), 2)}`;
}

// Making a formatter is slow and using one is fast, and a month needs a few for each day.
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(locale: string, options: Intl.DateTimeFormatOptions) {
	const key = `${locale} ${JSON.stringify(options)}`;
	const made =
		formatters.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
	formatters.set(key, made);
	return made;
}

const format = (date: string, locale: string, options: Intl.DateTimeFormatOptions) =>
	formatter(locale, options).format(stamp(date));

/** The whole date, like "Wednesday, December 23, 2026". */
export const longDate = (date: string, locale: string) =>
	format(date, locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" });

/** A range without what its ends share, like "December 23 – 27, 2026". */
export const longRange = (start: string, end: string, locale: string) =>
	formatter(locale, { year: "numeric", month: "long", day: "numeric" }).formatRange(
		stamp(start),
		stamp(end),
	);

/** A month's title, like "December 2026". */
export const monthTitle = (date: string, locale: string) =>
	format(date, locale, { year: "numeric", month: "long" });
export const monthName = (date: string, locale: string) => format(date, locale, { month: "long" });
export const yearName = (date: string, locale: string) => format(date, locale, { year: "numeric" });

const dayPart = (date: string, format_: Intl.DateTimeFormat) =>
	format_.formatToParts(stamp(date)).find((part) => part.type === "day")?.value ?? "";

/** The day's number in the locale's own digits, like "٢٣". */
export const dayNumber = (date: string, locale: string) =>
	dayPart(date, formatter(locale, { day: "numeric" }));

// Which day of its month a date is, in the locale's calendar system: 23 December 2026 is the
// 2nd of Dey in Persian. In Latin digits, so it reads as a number.
function dayOfMonth(date: string, locale: string) {
	const { calendar } = formatter(locale, {}).resolvedOptions();
	return Number(
		dayPart(date, formatter("en", { calendar, numberingSystem: "latn", day: "numeric" })),
	);
}

/** The first day of the month a date is in, in the locale's calendar system. */
export const monthStart = (date: string, locale: string) =>
	addDays(date, 1 - dayOfMonth(date, locale));

// No month in any of these systems is longer than 31 days.
export const nextMonth = (start: string, locale: string) => monthStart(addDays(start, 32), locale);
export const previousMonth = (start: string, locale: string) =>
	monthStart(addDays(start, -1), locale);

/** The first day of the month `count` months after the one a date is in, or before it. */
export function addMonths(date: string, count: number, locale: string) {
	let start = monthStart(date, locale);
	for (let turned = 0; turned < Math.abs(count); turned++) {
		start = count > 0 ? nextMonth(start, locale) : previousMonth(start, locale);
	}
	return start;
}

/** The same day some months away, or that month's last day when it's shorter. */
export function moveMonths(date: string, count: number, locale: string) {
	const start = addMonths(date, count, locale);
	const last = addDays(nextMonth(start, locale), -1);
	const same = addDays(start, dayOfMonth(date, locale) - 1);
	return same > last ? last : same;
}

/**
 * The same day and month a year away. A Hebrew or an Ethiopic year has 13 months, or 12. A year
 * with no month of that name has one that shares its start: Adar is Adar II in a leap year, and
 * Adar I and Adar II are both Adar in any other.
 */
export function moveYears(date: string, count: 1 | -1, locale: string) {
	const name = monthName(date, locale);
	const moved = (count > 0 ? [13, 12, 11] : [12, 13, 11]).map((months) => {
		const to = moveMonths(date, count * months, locale);
		return { to, other: monthName(to, locale) };
	});
	const same =
		moved.find(({ other }) => other === name) ??
		moved.find(({ other }) => other.startsWith(name) || name.startsWith(other));
	return same?.to ?? moveMonths(date, count * 12, locale);
}

function yearStart(date: string, locale: string) {
	const year = yearName(date, locale);
	let start = monthStart(date, locale);
	for (
		let before = previousMonth(start, locale);
		yearName(before, locale) === year;
		before = previousMonth(start, locale)
	) {
		start = before;
	}
	return start;
}

/** The first day of each month in a date's year, 12 or 13 of them. */
export function monthsOfYear(date: string, locale: string) {
	const year = yearName(date, locale);
	const months: Array<string> = [];
	for (
		let start = yearStart(date, locale);
		yearName(start, locale) === year;
		start = nextMonth(start, locale)
	) {
		months.push(start);
	}
	return months;
}

// The first day of the year after the one that starts at `start`. Its last month or so is a jump
// away, but for a year cut short, like the last of a Japanese era, which is walked.
function nextYear(start: string, locale: string) {
	const year = yearName(start, locale);
	const late = monthStart(addDays(start, 340), locale);
	let next = yearName(late, locale) === year ? late : start;
	while (yearName(next, locale) === year) {
		next = nextMonth(next, locale);
	}
	return next;
}

/** The first day of each year from one date to another. */
export function yearsBetween(from: string, to: string, locale: string) {
	const years: Array<string> = [];
	for (let start = yearStart(from, locale); start <= to; start = nextYear(start, locale)) {
		years.push(start);
	}
	return years;
}

// The day a week starts on, by region, from CLDR's weekData. Monday is the rest of the world's.
// `Intl.Locale` has it too, in `getWeekInfo()`, which Node before 24 and Firefox before 153 don't
// have, and a server and a browser that disagree would lay the month out twice.
const FRIDAY = new Set(["MV"]);
const SATURDAY = new Set("AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY".split(" "));
const SUNDAY = new Set(
	"AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW".split(
		" ",
	),
);
const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

/** The day the week starts on in a locale, from 1, Monday, to 7. One it asks for, like `en-US-u-fw-mon`, wins. */
export function firstDayOf(locale: string) {
	const asked = /-u-(?:.*-)?fw-(mon|tue|wed|thu|fri|sat|sun)/i.exec(locale)?.[1];
	if (asked) {
		return WEEKDAYS.indexOf(asked.toLowerCase()) + 1;
	}
	const region = new Intl.Locale(locale).maximize().region ?? "";
	if (FRIDAY.has(region)) {
		return 5;
	}
	if (SATURDAY.has(region)) {
		return 6;
	}
	return SUNDAY.has(region) ? 7 : 1;
}

/** The seven weekday names, in order. They're short, or one letter each where a short one is a whole word. */
export function weekdayNames(firstDay: number, locale: string) {
	// 1 January 2024 was a Monday.
	const week = Array.from({ length: 7 }, (_, index) => addDays("2024-01-01", firstDay - 1 + index));
	const short = week.map((date) => format(date, locale, { weekday: "short" }));
	return short.some((name) => name.length > 4)
		? week.map((date) => format(date, locale, { weekday: "narrow" }))
		: short;
}
