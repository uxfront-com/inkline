/**
 * What a Number Input's text means, with no page and no framework in it: its number, what's wrong
 * with it in words, what the form sends and whether a step can go further. Every target reads it,
 * Astro included.
 */
import { around, decimalsOf, MAX_DECIMALS, readNumber, stepped, writeNumber } from "./parse";
import type { NumberRules } from "./parse.ts";
import type { NumberInputBaseProps, NumberInputLabels } from "./types.ts";

const WORDS: NumberInputLabels = {
	increase: "Increase {name}",
	decrease: "Decrease {name}",
	notNumber: "Enter a number, like {example}",
	notWhole: "Enter a whole number",
	between: "Enter {low} or {high}",
	tooLow: "Enter {min} or more",
	tooHigh: "Enter {max} or less",
	tooLong: "Enter at most 15 digits",
};
/** How many steps `Page Up` goes, without a `largeStep`. */
const LARGE_STEPS = 10;

/** What people may enter and how it's written, with every prop that can't work replaced by its default. */
export interface FieldRules extends NumberRules {
	largeStep: number;
	decimals: number;
	grouping: boolean;
	locale: string;
	words: NumberInputLabels;
}

/** What the field holds: the page's number, and the text people see. */
export interface FieldEntry {
	value: number | null;
	text: string;
}

export interface FieldView {
	/** The number in the text, a refused one too, or `null` for none. */
	number: number | null;
	/** The number the field stands for: the page's while its own text shows, past a limit too, or else one people may enter. */
	meant: number | null;
	/** What's wrong with the text, in words, or `""`. */
	problem: string;
}

type RuleProps = Pick<
	NumberInputBaseProps,
	"min" | "max" | "step" | "largeStep" | "decimals" | "grouping" | "locale" | "labels"
>;

const finite = (number: number | undefined) => (Number.isFinite(number) ? number : undefined);
const isStep = (number: number | undefined): number is number =>
	number !== undefined && number > 0 && number < Infinity;
const isPlaces = (number: number) =>
	Number.isInteger(number) && number >= 0 && number <= MAX_DECIMALS;

export function rulesFor(props: RuleProps): FieldRules {
	const { decimals = 0, grouping = true, locale = "en-US" } = props;
	const step = isStep(props.step) ? props.step : 1;
	return {
		min: finite(props.min),
		max: finite(props.max),
		step,
		largeStep: isStep(props.largeStep) ? props.largeStep : step * LARGE_STEPS,
		decimals: isPlaces(decimals) ? decimals : 0,
		grouping,
		locale,
		words: { ...WORDS, ...props.labels },
	};
}

/** Changes when any of the rules does. */
export const keyOf = (rules: FieldRules) => JSON.stringify(rules);

/** An app can hand over `NaN`, like from `Number("abc")`. That's no number, so the field is empty. */
export const heldOf = (value: number | null): number | null =>
	Number.isFinite(value) ? value : null;

export const textOf = (number: number | null, rules: FieldRules) =>
	writeNumber(number, rules.locale, rules.grouping, rules.decimals);

/** The number as HTML writes it, which is what the form sends. */
export const plainText = (number: number | null) => writeNumber(number, "en-US", false, 0);

const fill = (sentence: string, values: Record<string, string>) =>
	sentence.replaceAll(/\{(\w+)\}/g, (hole, key: string) => values[key] ?? hole);

/** A button's name, like "Increase Quantity". */
export const buttonName = (sentence: string, name: string) => fill(sentence, { name }).trim();

/** What a number breaks, in words, or `""`. It only ever names numbers people may enter. */
function problemOf(number: number, rules: FieldRules): string {
	const { min, max, step, words } = rules;
	if (min !== undefined && number < min) {
		return fill(words.tooLow, { min: textOf(min, rules) });
	}
	// The highest number people may enter, which a step can put under `max`.
	const top = max === undefined ? Infinity : around(max, rules)[0];
	if (number > top) {
		return fill(words.tooHigh, { max: textOf(top, rules) });
	}
	const [low, high] = around(number, rules);
	if (low === high) {
		return "";
	}
	return step === 1 && Number.isInteger(min ?? 0)
		? words.notWhole
		: fill(words.between, { low: textOf(low, rules), high: textOf(high, rules) });
}

/** What the text says, whether or not people are done typing. */
function readText(text: string, rules: FieldRules) {
	if (!text.trim()) {
		return { number: null, problem: "" };
	}
	const { value: number, problem } = readNumber(text, rules.locale);
	if (number !== undefined) {
		return { number, problem: problemOf(number, rules) };
	}
	if (problem === "long") {
		return { number: null, problem: rules.words.tooLong };
	}
	const example = problemOf(1, rules) ? stepped(null, 1, rules.step, rules) : 1;
	return {
		number: null,
		problem: fill(rules.words.notNumber, { example: textOf(example, rules) }),
	};
}

export function fieldView(entry: FieldEntry, rules: FieldRules): FieldView {
	const held = heldOf(entry.value);
	// The page's own number needs no reading, so one with more digits than people can type stays.
	if (entry.text === textOf(held, rules)) {
		return { number: held, meant: held, problem: held === null ? "" : problemOf(held, rules) };
	}
	const { number, problem } = readText(entry.text, rules);
	return { number, meant: problem ? null : number, problem };
}

/** Whether a press that way would change nothing. */
export const isAtEnd = (number: number | null, direction: 1 | -1, rules: FieldRules) =>
	number !== null && stepped(number, direction, rules.step, rules) === number;

/** The same number, or refused text, in another language or format. Text that never was a number stays. */
export function rewritten(entry: FieldEntry, before: FieldRules, rules: FieldRules): string {
	const { text } = entry;
	const held = heldOf(entry.value);
	if (text === textOf(held, before)) {
		return textOf(held, rules);
	}
	if (before.locale === rules.locale) {
		return text;
	}
	const { value } = readNumber(text, before.locale);
	return value === undefined ? text : textOf(value, rules);
}

/** The keypad a phone shows. Some have no minus sign, so a number that can be negative gets the full keyboard. */
export function keypadFor({ min, step, decimals }: FieldRules): "numeric" | "decimal" | undefined {
	if (min === undefined || min < 0) {
		return undefined;
	}
	return Number.isInteger(min) && Number.isInteger(step) && decimals === 0 ? "numeric" : "decimal";
}

export const joinIds = (...ids: Array<string | undefined>) => ids.filter(Boolean).join(" ");

/** What can't work, for the warnings during development. */
export function numberInputProblems(
	value: number | null | undefined,
	props: RuleProps,
): Array<string> {
	const { min, max, step = 1, decimals = 0 } = props;
	const rules = rulesFor(props);
	const problems: Array<string> = [];
	if (min !== undefined && max !== undefined && min > max) {
		problems.push(`has a min, ${min}, after its max, ${max}, so no number is right.`);
	}
	if (!isStep(step)) {
		problems.push(`can't step by ${String(step)}: pass a step above 0, like 0.01 for a price.`);
	}
	// Zeros people see and can't change, since a number with those decimals is refused.
	if (decimals > Math.max(decimalsOf(rules.step), decimalsOf(rules.min ?? 0))) {
		problems.push(
			`shows ${decimals} decimals, and a step of ${step} refuses most numbers with them: pass a smaller step, like 0.01 for a price.`,
		);
	}
	if (value !== null && !Number.isFinite(value)) {
		problems.push(
			`can't read its value, ${String(value)}: pass a number, or null for an empty field.`,
		);
	}
	return problems;
}
