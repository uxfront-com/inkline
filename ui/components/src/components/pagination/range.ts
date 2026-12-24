// What a Pagination shows, worked out from its props. It knows nothing about the page it's in, so the
// markup uses it on every target, Astro included.

/** A page in the row, or a gap that stands for the ones left out. */
export interface PaginationEntry {
	/** The same for a page wherever it shows, so its element stays, with its focus, as the row changes. */
	key: string;
	kind: "page" | "gap";
	/** The page's number, or 0 for a gap. */
	page: number;
}

export interface PaginationRow {
	/** The current page, inside the range. */
	page: number;
	/** How many pages there are, when it's known. */
	pages: number | undefined;
	/** Whether there's no page before this one. */
	atStart: boolean;
	/** Whether there's no page after this one. */
	atEnd: boolean;
	entries: Array<PaginationEntry>;
}

/** Everything the row shows, whatever numbers come in. */
export function paginationRow(
	page: number,
	pages: number | undefined,
	hasNext: boolean,
	siblings: number,
): PaginationRow {
	// A list that's still loading can have 0 pages, and a filter can leave the page past the last one.
	const last = pages === undefined ? undefined : wholeNumber(pages, 1);
	const current = Math.min(wholeNumber(page, 1), last ?? Number.POSITIVE_INFINITY);
	return {
		page: current,
		pages: last,
		atStart: current === 1,
		atEnd: last === undefined ? !hasNext : current === last,
		entries: paginationEntries(current, last, wholeNumber(siblings, 0)),
	};
}

/** `template` with each `{page}` and `{pages}` filled in, like `"Page {page} of {pages}"`. */
export function fillPage(template: string, page: number, pages?: number): string {
	return template.replaceAll("{page}", String(page)).replaceAll("{pages}", String(pages ?? ""));
}

/** A whole number that's never under `least`, like for the `Infinity` of a total divided by 0. */
function wholeNumber(value: number, least: number): number {
	return Number.isFinite(value) ? Math.max(least, Math.floor(value)) : least;
}

/**
 * The first page, the last, the current one and its siblings, with a gap for the rest. With a total,
 * there are as many entries on every page, so Next stays where it is. A gap always stands for two pages
 * or more, since a single page would take the same room.
 */
function paginationEntries(
	page: number,
	pages: number | undefined,
	siblings: number,
): Array<PaginationEntry> {
	const gapBefore = page - siblings > 3;
	if (pages === undefined) {
		return gapBefore ? [...run(1, 1), gap("start"), ...run(page - siblings, page)] : run(1, page);
	}
	// An end with no gap shows this many pages: the first or the last, the two a gap would hide, and the
	// current one with its siblings.
	const edge = siblings * 2 + 3;
	if (pages <= edge + 2) {
		return run(1, pages);
	}
	if (!gapBefore) {
		return [...run(1, edge), gap("end"), ...run(pages, pages)];
	}
	if (page + siblings >= pages - 2) {
		return [...run(1, 1), gap("start"), ...run(pages - edge + 1, pages)];
	}
	return [
		...run(1, 1),
		gap("start"),
		...run(page - siblings, page + siblings),
		gap("end"),
		...run(pages, pages),
	];
}

/** The pages from `from` to `to`, both included. */
function run(from: number, to: number): Array<PaginationEntry> {
	return Array.from({ length: to - from + 1 }, (_, index) => ({
		key: `page-${from + index}`,
		kind: "page",
		page: from + index,
	}));
}

function gap(side: "start" | "end"): PaginationEntry {
	return { key: `gap-${side}`, kind: "gap", page: 0 };
}
