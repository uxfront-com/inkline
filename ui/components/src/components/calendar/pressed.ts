/**
 * What a component around the Calendar hears once a press on a day is over. It imports nothing, since
 * the Date Picker's `layer.ts` imports it too, and Astro's package leaves out what the Calendar's own
 * `layer.ts` needs.
 */

/** The event a pressed day sends. Its `detail` is the range's first day while it's half picked, or `""`. */
export const PRESSED = "calendar-pressed";

/** Sends it from the day's button. It bubbles, so a component around the Calendar hears it. */
export function tellPressed(root: HTMLElement, date: string, half: string): void {
	root
		.querySelector(`[data-slot="day"][data-date="${date}"]`)
		?.dispatchEvent(new CustomEvent(PRESSED, { bubbles: true, detail: half }));
}
