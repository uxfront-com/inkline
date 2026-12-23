/**
 * What the Calendar does in the page, with no framework in it: reading presses, keys and the two
 * selects, moving focus, and announcing. Only `ICalendarBase` imports it, and only from its hooks,
 * since Astro's package leaves the announcer out.
 */
import { announce, prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { addDays, moveMonths, moveYears, weekdayOf } from "./dates";

const dayAt = (target: EventTarget | null) =>
	(target as Element | null)?.closest<HTMLElement>('[data-slot="day"]') ?? undefined;

/** The date of the day around `target`, or `""` for anything else. */
export const dateAt = (target: EventTarget | null) => dayAt(target)?.dataset.date ?? "";

/** The button a press is on: `previous`, `next` or `day`. */
export const pressedSlot = (target: EventTarget | null) =>
	(target as Element | null)?.closest<HTMLElement>("button[data-slot]")?.dataset.slot ?? "";

/** The select a change is from, and the option it's on now. */
export function changedSelect(target: EventTarget | null): { slot: string; value: string } {
	const select = target as HTMLSelectElement;
	return { slot: select.dataset.slot ?? "", value: select.value };
}

/**
 * The day a key goes to, or nothing for a key that isn't the Calendar's. Left goes to the day on the
 * left, which is the next one where the page reads right to left.
 */
function destination(
	root: HTMLElement,
	date: string,
	{ key, shiftKey }: KeyboardEvent,
	locale: string,
	weekStart: number,
): string | undefined {
	if (key === "PageUp" || key === "PageDown") {
		const step = key === "PageDown" ? 1 : -1;
		return shiftKey ? moveYears(date, step, locale) : moveMonths(date, step, locale);
	}
	if (shiftKey) {
		return undefined;
	}
	const right = getComputedStyle(root).direction === "rtl" ? -1 : 1;
	const column = (weekdayOf(date) - weekStart + 7) % 7;
	const steps = new Map([
		["ArrowLeft", -right],
		["ArrowRight", right],
		["ArrowUp", -7],
		["ArrowDown", 7],
		["Home", -column],
		["End", 6 - column],
	]);
	const step = steps.get(key);
	return step === undefined ? undefined : addDays(date, step);
}

/** The day a key on a day goes to, kept from scrolling the page, or nothing. */
export function keyedDate(
	root: HTMLElement,
	event: KeyboardEvent,
	locale: string,
	weekStart: number,
): string | undefined {
	const date = dateAt(event.target);
	if (!date || event.ctrlKey || event.metaKey || event.altKey) {
		return undefined;
	}
	const to = destination(root, date, event, locale, weekStart);
	if (to) {
		event.preventDefault();
	}
	return to;
}

export function focusDate(root: HTMLElement, date: string): void {
	root.querySelector<HTMLElement>(`[data-slot="day"][data-date="${date}"]`)?.focus();
}

/** Whether focus is anywhere in the Calendar. */
export const hasFocus = (root: HTMLElement) => !!root.querySelector(":focus");

/** Disables the options that say so, since not every target can bind `disabled` on an `<option>`. */
export function disableOptions(root: HTMLElement): void {
	for (const option of root.querySelectorAll<HTMLOptionElement>("option")) {
		option.disabled = option.dataset.disabled !== undefined;
	}
}

export function say(root: HTMLElement, text: string): void {
	if (text) {
		announce(root, text);
	}
}

/** Puts the live region in the page before there's something to say. */
export const connectCalendar = (root: HTMLElement) => {
	prepareAnnouncer(root);
};
export const disconnectCalendar = (root: HTMLElement) => releaseAnnouncer(root);
