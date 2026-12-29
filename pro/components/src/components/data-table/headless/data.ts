// What a Data Table works out from its props, with no DOM in it, so it's the same on a server and on
// Astro. A look calls these too, and gets them from the package.

import type {
	DataTableColumn,
	DataTableQuery,
	DataTableRow,
	DataTableSort,
	DataTableView,
} from "../types.ts";

/** The rows a page holds when its size isn't a number of rows. */
const PAGE_SIZE = 10;
/** The accents Unicode writes after a letter. The marks of other scripts can make another letter. */
const ACCENTS = /[\u0300-\u036F]/g;
/** What has accents to look for. Most text hasn't, and taking them off is slow over many rows. */
const NOT_ASCII = /[^ -~]/;

/** `text` with each `{name}` in it replaced by `value`, whatever is in `value`. */
export function fill(text: string, name: string, value: string): string {
	// A function, since "$&" in a string means what was replaced.
	return text.replaceAll(`{${name}}`, () => value);
}

/** Text as the search compares it: with no accents, no capitals and no spaces around it. */
export function searchText(text: string): string {
	const lower = text.trim().toLowerCase();
	return NOT_ASCII.test(lower) ? lower.normalize("NFD").replaceAll(ACCENTS, "") : lower;
}

/** The page to show: the rows the search leaves, in order, cut to one page. */
export function viewOf<Row extends DataTableRow>({
	columns,
	rows,
	query,
	sort,
	page,
	pageSize,
	locale,
}: DataTableQuery<Row>): DataTableView<Row> {
	const wanted = searchText(query);
	const searched = columns.filter((column) => column.searchable !== false);
	const found = wanted
		? rows.filter((row) =>
				searched.some(({ key }) => searchText(String(valueOf(row, key))).includes(wanted)),
			)
		: rows;
	const size = pageSize >= 1 ? Math.floor(pageSize) : PAGE_SIZE;
	const pages = Math.max(1, Math.ceil(found.length / size));
	const current = page >= 1 ? Math.min(Math.floor(page), pages) : 1;
	const start = current === 1 ? 0 : (current - 1) * size;
	return {
		rows: sorted(found, columns, sort, locale).slice(start, start + size),
		count: found.length,
		pages,
	};
}

/** Where people are in the rows: what they searched for, the order, and their page of how many. */
export interface DataTablePlace {
	/** The search, as it's compared. */
	query: string;
	/** The sorted column and its direction, or nothing. */
	sort: string;
	page: number;
	pages: number;
}

/** The order as one word, so two can be compared. */
export function sortText(sort: DataTableSort | undefined): string {
	return sort ? `${sort.key} ${sort.direction}` : "";
}

/**
 * The page to be on after a change. A new search or a new order starts on its first page, unless the
 * app moves to a page of it at the same time. A page past the last one, like after rows have gone,
 * becomes the last.
 */
export function pageAfter(from: Omit<DataTablePlace, "pages">, to: DataTablePlace): number {
	const restarted = (to.query !== from.query || to.sort !== from.sort) && to.page === from.page;
	return restarted ? 1 : Math.min(to.page, to.pages);
}

/** The ids selected that still have a row, each one time. */
export function selectedIn(selected: Array<string>, rows: Array<DataTableRow>): Array<string> {
	const there = new Set(rows.map((row) => row.id));
	return [...new Set(selected)].filter((id) => there.has(id));
}

/** The free Table's columns, with sort buttons only where a script runs to answer them. */
export function tableColumns(
	columns: Array<DataTableColumn>,
	live: boolean,
): Array<Omit<DataTableColumn, "searchable">> {
	return columns.map(({ searchable: _searchable, ...column }) => ({
		...column,
		sortable: live && column.sortable !== false,
	}));
}

/** What a field can hold for the table to show, search and sort. */
type DataTableValue = string | number | boolean | null;

/** What the search has done, and what else the Table speaks of. */
export interface SearchState {
	/** The search, as it's compared. */
	query: string;
	count: number;
	loading: boolean;
	error: string;
}

/**
 * What a search says, or nothing. The Table speaks when its rows come, go, load or fail, so this stays
 * quiet then, and each count is said once.
 */
export function searchMessage(from: SearchState, to: SearchState, label: string): string {
	const searched = to.query !== from.query && to.count !== from.count;
	const tableSpeaks =
		!from.count || !to.count || from.loading || to.loading || from.error !== to.error;
	return searched && !tableSpeaks ? fill(label, "count", String(to.count)) : "";
}

/**
 * What a row holds in a field, as people compare it: a number, or the text the free Table shows in a
 * cell with no `cell` slot. Text with nothing in it means there's no value.
 */
function valueOf(row: DataTableRow, key: string): number | string {
	const value = (row as DataTableRow & Partial<Record<string, DataTableValue>>)[key];
	if (value === null || value === undefined || Number.isNaN(value)) {
		return "";
	}
	return typeof value === "number" ? value : String(value);
}

/** The rows in order, in a list of their own. */
function sorted<Row extends DataTableRow>(
	rows: Array<Row>,
	columns: Array<DataTableColumn>,
	sort: DataTableSort | undefined,
	locale: string,
): Array<Row> {
	if (!sort || !columns.some((column) => column.key === sort.key)) {
		return rows;
	}
	const { compare } = new Intl.Collator(locale, { numeric: true });
	const way = sort.direction === "descending" ? -1 : 1;
	const filled: Array<{ row: Row; value: number | string }> = [];
	const empty: Array<Row> = [];
	for (const row of rows) {
		const value = valueOf(row, sort.key);
		if (value === "") {
			empty.push(row);
		} else {
			filled.push({ row, value });
		}
	}
	filled.sort((one, other) => way * compareValues(one.value, other.value, compare));
	return [...filled.map(({ row }) => row), ...empty];
}

/** Numbers by size, then text by the language's order. */
function compareValues(
	one: number | string,
	other: number | string,
	compare: (one: string, other: string) => number,
): number {
	if (typeof one === "number" && typeof other === "number") {
		return one === other ? 0 : one < other ? -1 : 1;
	}
	if (typeof one === "number") {
		return -1;
	}
	return typeof other === "number" ? 1 : compare(one, other);
}
