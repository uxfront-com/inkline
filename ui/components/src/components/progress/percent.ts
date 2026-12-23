/** Enough decimals to undo a floating-point error, and too many to round 99.9999 up to 100. */
const DECIMALS = 6;

/** Whether a bar can count to `max`: a finite number above 0. */
export function isCountable(max: number): boolean {
	return Number.isFinite(max) && max > 0;
}

/**
 * The whole percentage of `max` that `value` is, or `undefined` while nobody knows, which is when
 * `value` isn't a finite number, or `max` isn't one above 0.
 *
 * It's rounded down, and it's 100 only once `value` reaches `max`. It multiplies first, since
 * `29 / 100 * 100` is 28.999999999999996. `0.29 * 100` is too, so it's rounded before it's cut.
 */
export function percent(value: number | null | undefined, max: number): number | undefined {
	if (typeof value !== "number" || !Number.isFinite(value) || !isCountable(max)) return undefined;
	if (value >= max) return 100;
	const done = Math.floor(Number(((value * 100) / max).toFixed(DECIMALS)));
	return Math.min(Math.max(done, 0), 99);
}
