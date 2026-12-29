// Text to a number and back, in a language's own digits and separators, and where a step lands.
// It's plain JavaScript with no framework in it, and `Intl` is all it needs.

export interface NumberRules {
	min?: number;
	max?: number;
	/** The gap between two allowed numbers, counted from `min`, or else from 0. */
	step: number;
}

export interface Reading {
	value?: number;
	/** `number` for text that isn't one, and `long` for more digits than a number can hold. */
	problem?: "number" | "long";
}

/** The digits a JavaScript number keeps, whatever they are. */
const MAX_DIGITS = 15;
/** Longer text than any number needs, with its separators. Reading stops there, so a pasted book can't hang the page. */
const MAX_LENGTH = 100;
/** The most decimals every browser's `Intl` can write. */
export const MAX_DECIMALS = 20;
/** The most decimals `toFixed` can write. */
const MAX_PLACES = 100;

/** The zeros of the Arabic, Persian, Devanagari and full-width digits. The other nine follow each one. */
const OTHER_ZEROS = ["٠", "۰", "०", "０"].map((zero) => zero.codePointAt(0) ?? 0);

/** Undoes the error an app's own sum brings in, like 0.1 + 0.2. A whole number has none. */
export const exact = (value: number) =>
	Number.isInteger(value) ? value : Number(value.toPrecision(MAX_DIGITS));

function marksOf(locale: string) {
	const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(-12_345_678.9);
	const digits = new Intl.NumberFormat(locale, { useGrouping: false }).format(9_876_543_210);
	return {
		group: plainMark(parts.find(({ type }) => type === "group")?.value ?? ","),
		decimal: parts.find(({ type }) => type === "decimal")?.value ?? ".",
		digits: Array.from(digits).reverse(),
	};
}

/** One kind of space and one kind of apostrophe, whichever the language or the keyboard has. */
const plainMark = (text: string) => text.replaceAll(/\s/g, " ").replaceAll("’", "'");

/** `text` as "1234.5", given what separates its groups and its decimals, or `undefined` when it isn't a number. */
function plain(text: string, group: string, decimal: string) {
	const [whole = "", fraction = "", ...more] = text.split(decimal);
	if (more.length > 0 || !/^\d*$/.test(fraction)) {
		return undefined;
	}
	const separator = [group, " ", "'"].find((mark) => whole.includes(mark));
	const groups = separator ? whole.split(separator) : [whole];
	// Groups are whole, so "1,23,4" isn't a number. Those in the middle can have two digits, as in India.
	const isWhole = separator
		? /^\d{1,3}$/.test(groups[0] ?? "") &&
			groups.slice(1, -1).every((part) => /^\d{2,3}$/.test(part)) &&
			/^\d{3}$/.test(groups.at(-1) ?? "")
		: /^\d*$/.test(whole);
	const digits = groups.join("");
	return isWhole && digits + fraction ? `${digits || "0"}.${fraction || "0"}` : undefined;
}

/** Reads what people type or paste. It never guesses: text that isn't a number has a `problem` and no value. */
export function readNumber(text: string, locale: string): Reading {
	const { group, decimal, digits } = marksOf(locale);
	const latin = text
		// The marks that set a number's direction.
		.replaceAll(/[\u200E\u200F\u061C\u2066-\u2069]/g, "")
		.replaceAll(/\p{Nd}/gu, (digit) => {
			const own = digits.indexOf(digit);
			if (own >= 0) {
				return String(own);
			}
			const code = digit.codePointAt(0) ?? 0;
			const zero = OTHER_ZEROS.find((first) => code >= first && code < first + 10);
			return zero === undefined ? digit : String(code - zero);
		})
		.replaceAll("．", ".")
		.replaceAll("，", ",");
	// A currency or percent sign around the number goes. One inside it isn't skipped, since "1$2" could be anything.
	const [first, last] = [latin.search(/\d/), latin.search(/\d\D*$/)];
	const bare = latin.replaceAll(/[\p{Sc}%٪]/gu, (sign, at: number) =>
		at > first && at < last ? sign : "",
	);
	const signed = plainMark(bare).trim();
	const isNegative = /^[-−–﹣－]/.test(signed);
	const unsigned = signed.replace(/^[-−–﹣－+] */, "");
	if (unsigned.length > MAX_LENGTH) {
		return { problem: /^[\d.,٬٫' ]*$/.test(unsigned) ? "long" : "number" };
	}
	const found =
		plain(unsigned, group, decimal) ??
		// The other way round, only for text the language itself can't read.
		(decimal === "." ? plain(unsigned, ".", ",") : plain(unsigned, ",", "."));
	if (found === undefined) {
		return { problem: "number" };
	}
	const significant = found
		.replace(/\.?0*$/, "")
		.replace(".", "")
		.replace(/^0+/, "");
	if (significant.length > MAX_DIGITS) {
		return { problem: "long" };
	}
	// `|| 0` turns -0 into 0.
	return { value: Number(isNegative ? `-${found}` : found) || 0 };
}

/** How many decimals a number has, also one JavaScript writes with an exponent, like 1e-7. */
export function decimalsOf(value: number) {
	const [digits = "", power = "0"] = String(value).split("e");
	return Math.min(MAX_PLACES, Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(power)));
}

/** Writes a number the language's way, with at least `decimals` decimals and all of its own. */
export function writeNumber(
	value: number | null,
	locale: string,
	grouping: boolean,
	decimals: number,
) {
	if (value === null) {
		return "";
	}
	const number = exact(value) || 0;
	return new Intl.NumberFormat(locale, {
		useGrouping: grouping,
		minimumFractionDigits: decimals,
		maximumFractionDigits: Math.max(decimals, Math.min(MAX_DECIMALS, decimalsOf(number))),
	}).format(number);
}

const stepOf = (step: number) => (step > 0 && step < Infinity ? step : 1);

/** Division that rounds down below zero too. BigInt's own rounds toward it. */
function floorDivide(count: bigint, by: bigint) {
	const whole = count / by;
	return count % by < BigInt(0) ? whole - BigInt(1) : whole;
}

/**
 * The allowed numbers around `value`, counted in whole numbers. Subtracting `min` from a fraction
 * leaves an error no rounding catches, since 35.6 - 35.5 isn't 0.1. So each number first becomes a
 * count of the smallest decimal any of them has.
 */
function gridOf(value: number, { min: least, step }: NumberRules) {
	const min = least !== undefined && Number.isFinite(least) ? least : 0;
	const places = Math.max(...[value, min, stepOf(step)].map((number) => decimalsOf(exact(number))));
	// `toFixed` writes a number from 1e21 up with an exponent, which BigInt can't read.
	const count = (number: number) =>
		Number.isInteger(number)
			? BigInt(number) * BigInt(`1${"0".repeat(places)}`)
			: BigInt(exact(number).toFixed(places).replace(".", ""));
	const base = count(min);
	const unit = count(stepOf(step));
	return {
		below: floorDivide(count(value) - base, unit),
		isOn: (count(value) - base) % unit === BigInt(0),
		at: (index: bigint) => Number(`${base + index * unit}e-${places}`),
	};
}

/** The two allowed numbers around `value`, which are the same when it's allowed. Limits are up to you. */
export function around(value: number, rules: NumberRules): [number, number] {
	if (!Number.isFinite(value)) {
		return [value, value];
	}
	const { below, isOn, at } = gridOf(value, rules);
	return [at(below), at(isOn ? below : below + BigInt(1))];
}

/**
 * Where a press goes from `value`: to the next allowed number, or `amount` further from one that's
 * allowed, and never past a limit. An empty field starts at 0.
 */
export function stepped(
	value: number | null,
	direction: 1 | -1,
	amount: number,
	rules: NumberRules,
) {
	const { min = -Infinity, max = Infinity } = rules;
	const from = exact(value ?? 0);
	// The highest allowed number, which a step can put under `max`.
	const top = around(max, rules)[0];
	if (value !== null && (direction > 0 ? from >= top : from <= min)) {
		return value;
	}
	const { below, isOn, at } = gridOf(from, rules);
	const presses = Math.round(exact(amount / stepOf(rules.step)));
	const steps = BigInt(Number.isFinite(presses) ? Math.max(1, presses) : 1);
	const next = isOn ? below + BigInt(direction) * steps : below + BigInt(direction > 0 ? 1 : 0);
	return Math.max(min, Math.min(top, at(next)));
}
