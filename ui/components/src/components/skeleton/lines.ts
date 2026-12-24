/**
 * The number of each line to draw, from 0. `lines` often comes from data, so it's rounded down, and
 * anything below 1, infinite or not a number is one line, since a placeholder has to show something.
 */
export function lineNumbers(lines: number): number[] {
	const count = Number.isFinite(lines) ? Math.max(1, Math.floor(lines)) : 1;
	return Array.from({ length: count }, (_, line) => line);
}
