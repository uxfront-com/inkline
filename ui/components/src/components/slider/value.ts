// A Slider's arithmetic, with no framework and no page in it. A wrong number from outside, off the
// scale or not a number at all, is put right here, so everything else can trust what it gets.
import type { SliderEnds } from "./types.ts";

/** The scale the values sit on. */
export interface SliderScale {
	min: number;
	max: number;
	step: number;
}

/** Enough decimals to undo a floating-point error, like 0.1 + 0.2. */
const DECIMALS = 10;
/** The decimals of a share of the track, which are finer than a pixel on any screen. */
const SHARE_DECIMALS = 6;

export const tidy = (value: number): number => Number(value.toFixed(DECIMALS));

/** A native range input takes a step of 0 or less as 1. */
const unitOf = (step: number): number => (step > 0 && Number.isFinite(step) ? step : 1);

/** The nearest value on the scale, as a native range input would pick it. */
export function settle(value: number, { min, max, step }: SliderScale): number {
	if (Number.isNaN(Number(value)) || max <= min) return min;
	const unit = unitOf(step);
	const steps = Math.round(tidy((Math.min(max, Math.max(min, value)) - min) / unit));
	const settled = tidy(min + steps * unit);
	return settled > max ? tidy(settled - unit) : settled;
}

/** The highest value the steps reach, which can be under `max`. */
const topOf = (scale: SliderScale): number => settle(scale.max, scale);

/**
 * The gap a range's thumbs keep: whole steps, since a value between two would be rounded and could
 * leave less than `minGap`, and never more than the scale.
 */
export function gapOf(minGap: number, scale: SliderScale): number {
	if (!(minGap > 0)) return 0;
	const unit = unitOf(scale.step);
	return Math.min(tidy(topOf(scale) - scale.min), tidy(Math.ceil(tidy(minGap / unit)) * unit));
}

/** A range's start, held low enough at the top of the scale to leave the gap above it. */
export function settleStart(start: number, minGap: number, scale: SliderScale): number {
	return Math.min(settle(start, scale), tidy(topOf(scale) - gapOf(minGap, scale)));
}

/** A range's end, moved up when it's less than the gap above the start. */
function settleEnd(start: number, end: number, minGap: number, scale: SliderScale): number {
	const lowest = settleStart(start, minGap, scale);
	return Math.max(settle(end, scale), tidy(lowest + gapOf(minGap, scale)));
}

/** What the last thumb holds: a range's end, or else the one value. */
export function settleLast(
	range: boolean,
	values: { value: number; start: number; end: number },
	minGap: number,
	scale: SliderScale,
): number {
	return range ? settleEnd(values.start, values.end, minGap, scale) : settle(values.value, scale);
}

/** From 0 to 1, how far along the track a value sits. */
export function share(value: number, { min, max }: SliderScale): number {
	return max > min ? Number(((value - min) / (max - min)).toFixed(SHARE_DECIMALS)) : 0;
}

/** What screen readers say for a value: the page's words for it, or else the number. */
export function wordsFor(
	text: string | SliderEnds | undefined,
	which: keyof SliderEnds,
	value: number,
): string {
	return (typeof text === "object" ? text[which] : text) ?? String(value);
}

/** What's wrong with the scale, for a warning in development. */
export function scaleProblem(
	scale: SliderScale,
	range: boolean,
	minGap: number,
): string | undefined {
	if (!(scale.max > scale.min)) {
		return `has a max of ${scale.max}, which isn't above its min of ${scale.min}, so it can't move.`;
	}
	if (!(scale.step > 0) || !Number.isFinite(scale.step)) {
		return `has a step of ${scale.step}, so it uses 1: give it a number above 0.`;
	}
	if (range && minGap > topOf(scale) - scale.min) {
		return `has a minGap of ${minGap}, wider than its scale, so its thumbs can't move.`;
	}
	return undefined;
}
