// Which page a press on a Pagination asks for, and which presses a change of page leaves waiting. Only
// `IPaginationBase` imports it, and it has no framework in it.

/** A control that was pressed, by the page it goes to. */
export interface Press {
	page: number;
	/** Whether it's a link, whose new address changes the page. A button changes it in place. */
	link: boolean;
}

/** The control a click lands on, or `undefined` when it asks this page for nothing. */
export function pressOf(event: MouseEvent): Press | undefined {
	const control = (event.target as Element).closest<HTMLElement>("a[data-page], button[data-page]");
	if (!control || control.getAttribute("aria-disabled") === "true") {
		return undefined;
	}
	const link = control.localName === "a";
	// These open a link somewhere else, like in a new tab, so this page stays as it is.
	if (link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
		return undefined;
	}
	return { page: Number(control.dataset.page), link };
}

/**
 * The presses still waiting for their page, now that `page` is the current one. `asked` holds the pages
 * people have pressed and haven't got yet, in order. A router that takes its time answers one after the
 * other, so the later ones stay. A page nobody asked for, like a filter's, means that none will do.
 */
export function stillAsked(asked: Array<number>, page: number): Array<number> {
	const index = asked.indexOf(page);
	return index === -1 ? [] : asked.slice(index + 1);
}
