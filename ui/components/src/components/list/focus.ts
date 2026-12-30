// Keeps focus on a row's control when it's drawn again, with no framework in it. When the page hands
// Solid new objects for the same rows, as a refetch does, it builds a slot that takes its props apart
// in its parameters again, and the control people were on goes. Only `IListBase` imports it.
//
// A row that has left the list is the page's to handle, since only the page knows what comes next.

import type { ListItem } from "./types.ts";

const CONTROLS = "a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]";

/** The control in a list that has focus, by where it is, since its element may be replaced. */
export interface HeldFocus {
	list: Element;
	/** The row's `id`. */
	id: string;
	/** Which of the row's controls it is. */
	place: number;
}

const controlsOf = (row: Element | undefined) => [
	...(row?.querySelectorAll<HTMLElement>(CONTROLS) ?? []),
];

/** Where focus is, from what took it. Nothing when that's not a control of a row's. */
export function holdFocus(
	list: Element,
	target: HTMLElement,
	items: Array<ListItem>,
): HeldFocus | undefined {
	const rows = [...list.children];
	const index = rows.findIndex((row) => row.contains(target));
	const id = items[index]?.id;
	const place = controlsOf(rows[index]).indexOf(target);
	return id === undefined || place < 0 ? undefined : { list, id, place };
}

/** Whether people have taken focus out of the list. */
export function hasLeft({ list }: HeldFocus): boolean {
	return !list.contains(document.activeElement);
}

/** Gives focus back once the new rows are in the page, when drawing them took it from a row that's still there. */
export function returnFocus({ list, id, place }: HeldFocus, items: Array<ListItem>): void {
	if (document.activeElement !== document.body) return;
	const row = list.children[items.findIndex((item) => item.id === id)];
	controlsOf(row)[place]?.focus({ preventScroll: true });
}
