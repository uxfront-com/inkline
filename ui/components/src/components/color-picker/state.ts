/**
 * What the Color Picker shows and sends, worked out from its text and its props, with no framework and
 * no page in it. The server and every target run it, Astro included.
 *
 * `fieldView` answers everything at once, so what people see, what stops the form and what the form
 * sends always come from the same reading.
 */
import { nameOf, readColor, START, toHex } from "./color";
import type {
	ColorNaming,
	ColorParts,
	ColorPickerBaseProps,
	ColorPickerLabels,
	ColorSwatch,
	ColorWords,
} from "./types.ts";

const EXAMPLE = "#3b82f6";

const WORDS: ColorWords = {
	veryDark: "very dark",
	dark: "dark",
	light: "light",
	veryLight: "very light",
	grayish: "grayish",
	pale: "pale",
	vibrant: "vibrant",
	white: "white",
	gray: "gray",
	black: "black",
	brown: "brown",
	pink: "pink",
	red: "red",
	orange: "orange",
	yellow: "yellow",
	green: "green",
	cyan: "cyan",
	blue: "blue",
	purple: "purple",
	magenta: "magenta",
};

const ENGLISH = {
	open: "Choose color",
	change: "Change color, {color}",
	close: "Close",
	area: "Saturation and brightness",
	saturation: "Saturation",
	brightness: "Brightness",
	hue: "Hue",
	opacity: "Opacity",
	swatches: "Swatches",
	eyedropper: "Pick a color from the screen",
	example: "For example, {color}",
	notColor: "Enter a color like {color}",
	noOpacity: "Enter a color with no opacity, like {color}",
	closest: "The closest color a screen can show everywhere: {color}",
	name: "{lightness} {chroma} {hue}",
	translucent: "{color}, {opacity} opacity",
};

/** The labels with every word there. */
export type FullLabels = Omit<ColorPickerLabels, "words"> & ColorNaming;

export const labelsFor = (labels: Partial<ColorPickerLabels> | undefined): FullLabels => ({
	...ENGLISH,
	...labels,
	words: { ...WORDS, ...labels?.words },
});

const fill = (sentence: string, color: string) => sentence.replace("{color}", () => color);

/** Whether the value can be this color: a hex, and one with opacity only with `alpha`. */
const canHold = (color: unknown, alpha: boolean) =>
	typeof color === "string" &&
	(alpha ? /^#[\da-f]{6}([\da-f]{2})?$/i : /^#[\da-f]{6}$/i).test(color);

/** The app's color. One the value can't be counts as none, with a warning during development. */
export const heldFrom = (value: string, alpha: boolean) => (canHold(value, alpha) ? value : "");

/** Two hexes are one color whatever their case. */
export const isSame = (one: string, other: string) => one.toLowerCase() === other.toLowerCase();

/** The parts of a held color. What its hex can't say, like a gray's hue, stays as `last` has it. */
export const partsOf = (color: string, last?: ColorParts): ColorParts =>
	(color && readColor(color, last)?.parts) || START;

/** Whether people moved any part, which a hex can't always tell. */
export const hasMoved = (from: ColorParts, to: ColorParts) =>
	(["hue", "saturation", "brightness", "opacity"] as const).some((part) => from[part] !== to[part]);

/** A swatch the value can't be is left out, like one with opacity when `alpha` is off. */
export const picksFrom = (swatches: Array<ColorSwatch>, alpha: boolean) =>
	swatches.filter((swatch) => canHold(swatch.value, alpha));

/** The props a reading depends on. */
export interface FieldRules {
	alpha: boolean;
	disabled: boolean;
	readonly: boolean;
	locale: string;
	/** The script has started, and the field is a text field that reads more than hex. */
	scripted: boolean;
	words: FullLabels;
}

/** What's in the field, and where people are in it. */
export interface FieldEntry {
	/** The color the app holds, or `""`. */
	held: string;
	text: string;
	/** People are still typing, so a new error waits. */
	typing: boolean;
	/** What people typed was outside sRGB, and `held` is the closest color. */
	closest: boolean;
}

export interface FieldView {
	/** The color the text says, or `""` for none and for text that's refused. */
	color: string;
	/** Whether that color is only the closest to what the text says. */
	isWide: boolean;
	/** What's wrong with the text, whether or not it shows yet. */
	problem: string;
	/** The error that shows, or `""`. */
	error: string;
	/** What stops the form, for `setCustomValidity`. */
	stop: string;
	/** What the form sends. */
	sent: string;
	/** The line under the field. */
	message: string;
	buttonName: string;
	/** The server sends the browser's own color field. */
	native: boolean;
	/** What the server's text field checks. */
	pattern: string | undefined;
}

function read({ held, text }: FieldEntry, { alpha, words }: FieldRules) {
	if (text === held || !text.trim()) {
		return { color: text.trim(), problem: "", isWide: false };
	}
	const found = readColor(text);
	const color = found ? toHex(found.parts) : "";
	if (!found || !canHold(color, alpha)) {
		const problem = fill(found ? words.noOpacity : words.notColor, EXAMPLE);
		return { color: "", problem, isWide: false };
	}
	return { color, problem: "", isWide: found.isWide };
}

/** Everything the field shows and sends, for what's in it now. */
export function fieldView(entry: FieldEntry, rules: FieldRules): FieldView {
	const { held, typing, closest } = entry;
	const { alpha, disabled, readonly, locale, scripted, words } = rules;
	// People can't change it, so there's nothing for them to fix.
	const locked = disabled || readonly;
	const { color, problem, isWide } = read(entry, rules);
	const error = scripted && !locked && !typing ? problem : "";
	const spoken = held ? nameOf(partsOf(held), words, locale) : "";
	// The browser's own field can't be empty, read-only or see-through in every browser.
	const native = !scripted && !!held && !alpha && !readonly;

	let message = error || spoken || fill(words.example, EXAMPLE);
	if (!error && spoken && closest) {
		message = fill(words.closest, spoken);
	}
	if (!scripted && !locked) {
		// Nothing would keep a name right before the script, once people change the color.
		message = native ? "" : fill(words.example, EXAMPLE);
	}
	return {
		color,
		isWide,
		problem,
		error,
		stop: locked ? "" : problem,
		sent: locked || problem ? held : color,
		message,
		buttonName: spoken ? fill(words.change, spoken) : words.open,
		native,
		pattern: patternFor(scripted || native, alpha),
	};
}

function patternFor(checked: boolean, alpha: boolean) {
	if (checked) {
		return undefined;
	}
	return alpha ? "#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?" : "#[0-9a-fA-F]{6}";
}

/** The field with a color in it that the page or the panel set. */
export const entryFor = (held: string): FieldEntry => ({
	held,
	text: held,
	typing: false,
	closest: false,
});

/** The field after a key. An error that's already there stays until the text is right, and a new one waits. */
export function typed(entry: FieldEntry, rules: FieldRules, text: string): FieldEntry {
	const next = { ...entry, text };
	const showed = !entry.typing && !!fieldView(entry, rules).problem;
	return { ...next, typing: !(showed && fieldView(next, rules).problem) };
}

export const joinIds = (...ids: Array<string | undefined>) => ids.filter(Boolean).join(" ");

/** What a developer got wrong, for a warning in development. */
export function colorPickerProblems(
	value: string,
	{ alpha, swatches }: Required<Pick<ColorPickerBaseProps, "alpha" | "swatches">>,
): Array<string> {
	const shape = alpha ? "#rrggbb or #rrggbbaa" : "#rrggbb, or turn on alpha for one with opacity";
	const problems: Array<string> = [];
	if (value && !canHold(value, alpha)) {
		problems.push(`can't read its value, ${JSON.stringify(value)}. Pass a color as ${shape}.`);
	}
	for (const swatch of swatches) {
		if (!canHold(swatch.value, alpha)) {
			problems.push(
				`leaves out the swatch ${JSON.stringify(swatch.value)}. Pass a color as ${shape}.`,
			);
		} else if (!swatch.label?.trim()) {
			problems.push(
				`has a swatch with no label, ${swatch.value}. Give it a name people know, like "Leaf".`,
			);
		}
	}
	return problems;
}
