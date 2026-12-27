// A Splitter's arithmetic, its keys and its words, with no DOM in it, so it goes to every target. The sums
// and the keys are the Open Components reference's own, so fix a bug in them there too.
import type { SplitterLabels } from "./types.ts";

/** The panel people can fold. */
export type Side = "start" | "end";

export interface Limits {
	min: number;
	max: number;
}

export interface Size {
	/** The start panel's share of the room, in percent. */
	value: number;
	/** The panel that can fold is folded. `value` is then the size it comes back at. */
	folded: boolean;
}

/** What people ask of the handle. */
export type Ask =
	/** To a place, in percent. */
	| { kind: "drag"; to: number }
	/** Some steps, toward the end when it's above 0. `held` is a key that repeats. */
	| { kind: "step"; steps: number; held?: boolean }
	/** Assistive technology moved the input itself, by this much in percent. */
	| { kind: "nudge"; by: number }
	| { kind: "limit"; last: boolean }
	| { kind: "fold" };

/** What the handle follows, from the component's props. */
export interface Rules {
	limits: Limits;
	/** How far one step goes, in percent. */
	step: number;
	side: Side | undefined;
}

/** `Page Up` and `Page Down` take this many steps. */
const PAGE = 4;

// A drag gives a share like 41.66666666666667, and two decimals are finer than a pixel on any screen.
const tidy = (value: number) => Number(value.toFixed(2));

/** Limits that hold: from 0 to 100, and never crossed. */
export function limitsOf(min: number, max: number): Limits {
	const low = Math.min(100, Math.max(0, min));
	return { min: low, max: Math.max(low, Math.min(100, max)) };
}

/** A native input takes a step of 0 or less as 1, so a key does too. */
export const unitOf = (step: number) => (step > 0 ? step : 1);

/** The nearest size between the limits. */
export function settle(value: number, { min, max }: Limits): number {
	return tidy(Math.min(max, Math.max(min, Number.isFinite(value) ? value : 50)));
}

/** What's left for the end panel. */
export const restOf = (value: number) => tidy(100 - value);

/** What the input holds: where the handle is, as a whole number. A folded panel has no room at all. */
export function shownOf({ value, folded }: Size, side: Side | undefined): number {
	if (folded && side) return side === "start" ? 0 : 100;
	return Math.round(value);
}

/** Half way past its limit, a dragged panel folds. It keeps the size it had before the drag. */
function dragged(to: number, before: Size, { limits, side }: Rules): Size {
	const folds =
		(side === "start" && to < limits.min / 2) || (side === "end" && to > (100 + limits.max) / 2);
	return folds
		? { value: before.value, folded: true }
		: { value: settle(to, limits), folded: false };
}

function moved(now: Size, by: number, held: boolean, { limits, side }: Rules): Size {
	// Away from the edge the panel folds to.
	const opens = side === "start" ? by > 0 : by < 0;
	if (now.folded) return { ...now, folded: !opens };
	const value = settle(now.value + by, limits);
	// It's at the limit already, so this step folds the panel. A held key stops there, or people would
	// fold it by accident.
	return { value, folded: !!side && !opens && !held && value === now.value };
}

/** The size people get for what they ask. `before` is the size from before the drag or the key. */
export function answer(ask: Ask, now: Size, before: Size, rules: Rules): Size {
	switch (ask.kind) {
		case "drag":
			return dragged(ask.to, before, rules);
		case "step":
			return moved(now, ask.steps * rules.step, ask.held ?? false, rules);
		case "nudge":
			// One step at least, whatever the browser's own step is.
			return moved(now, Math.sign(ask.by) * Math.max(rules.step, Math.abs(ask.by)), false, rules);
		case "limit":
			return { value: ask.last ? rules.limits.max : rules.limits.min, folded: false };
		case "fold":
			return rules.side ? { value: now.value, folded: !now.folded } : now;
	}
}

/** Whether a step that way changes nothing: -1 toward the start, and 1 toward the end. */
export function isStuck(steps: 1 | -1, now: Size, rules: Rules): boolean {
	const next = moved(now, steps * rules.step, false, rules);
	return next.value === now.value && next.folded === now.folded;
}

/**
 * What a key asks for. The handle goes where the arrow points, so Down makes the top panel of a vertical
 * Splitter bigger. On a side by side one, Up and Down raise and lower the size, as on every slider.
 */
export function askOf(
	key: string,
	held: boolean,
	vertical: boolean,
	rtl: boolean,
): Ask | undefined {
	const across = rtl ? -1 : 1;
	const up = vertical ? -1 : 1;
	const steps = new Map([
		["ArrowRight", across],
		["ArrowLeft", -across],
		["ArrowUp", up],
		["ArrowDown", -up],
		["PageUp", up * PAGE],
		["PageDown", -up * PAGE],
	]).get(key);
	if (steps !== undefined) return { kind: "step", steps, held };
	return key === "Home" || key === "End" ? { kind: "limit", last: key === "End" } : undefined;
}

const WORDS: SplitterLabels = {
	value: "{percent}",
	folded: "Folded",
	decrease: "Decrease {label}",
	increase: "Increase {label}",
};
const fill = (text: string, values: Record<string, string>) =>
	text.replaceAll(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);

/** The size in words, or that a panel is folded. */
export function valueText(
	{ value, folded }: Size,
	labels: Partial<SplitterLabels> | undefined,
	locale: string,
): string {
	const percent = new Intl.NumberFormat(locale, { style: "percent" }).format(value / 100);
	const which = folded ? "folded" : "value";
	return fill(labels?.[which] ?? WORDS[which], { percent });
}

/** What a button does, and to what. */
export const buttonName = (
	which: "decrease" | "increase",
	label: string,
	labels: Partial<SplitterLabels> | undefined,
) => fill(labels?.[which] ?? WORDS[which], { label });

/** What's wrong with the props, for a warning in development. */
export function problemsOf(
	label: string | undefined,
	min: number,
	max: number,
	folded: boolean,
	side: Side | undefined,
): Array<string> {
	const problems: Array<string> = [];
	if (!label?.trim()) {
		problems.push(
			'has no label, so screen readers can\'t say what it sizes: give it one, like "File list width".',
		);
	}
	if (!(max > min)) {
		problems.push(
			`has a max of ${max}, which isn't above its min of ${min}, so its handle can't move.`,
		);
	}
	if (folded && !side) {
		problems.push("is folded, and foldable names no panel, so both of them show.");
	}
	return problems;
}

/** What's wrong with a vertical one that nothing gives a height, for a warning in development. */
export const NO_HEIGHT =
	"is vertical and has no height, so nothing in it shows: give it one from a class.";
