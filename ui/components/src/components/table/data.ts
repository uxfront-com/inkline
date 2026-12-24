// What a Table works out from its props, with no DOM in it. The markup reads it on every target,
// Astro included, so it never imports the live region, which Astro's package leaves out.

import type { TableCellRow, TableColumn, TableRow, TableSort } from "./types.ts";

/** What a row holds in a field the table shows as it is. */
type TableValue = string | number | boolean | null;

/** What a cell shows with no `cell` slot: the field as text, and nothing for a missing one. */
export function cellText(row: TableRow, key = ""): string {
	const value = (row as TableRow & Partial<Record<string, TableValue>>)[key];
	return value === null || value === undefined ? "" : String(value);
}

/** The row as its `cell` slot reads it. */
export function cellRow<Row extends TableRow>(row: Row): TableCellRow<Row> {
	return row;
}

/** `text` with each `{name}` in it replaced by `value`, whatever is in `value`. */
export function fill(text: string, name: string, value: string): string {
	// A function, since "$&" in a string means what was replaced.
	return text.replaceAll(`{${name}}`, () => value);
}

/** The sort a press on a header asks for: ascending first, then the other direction. */
export function nextSort(sort: TableSort | undefined, key: string): TableSort {
	const ascending = sort?.key === key && sort.direction === "ascending";
	return { key, direction: ascending ? "descending" : "ascending" };
}

/** The ids in the selection that are on this page. */
export function idsShown(selected: Array<string>, rows: Array<TableRow>): Array<string> {
	return selected.filter((id) => rows.some((row) => row.id === id));
}

/** The selection once `shown` are the ones selected on this page. Those on other pages are kept. */
export function selectShown(
	selected: Array<string>,
	rows: Array<TableRow>,
	shown: Array<string>,
): Array<string> {
	return [...selected.filter((id) => !rows.some((row) => row.id === id)), ...shown];
}

/** Whether two selections hold the same ids, in any order. */
export function sameIds(one: Array<string>, other: Array<string>): boolean {
	return one.length === other.length && one.every((id) => other.includes(id));
}

/** Whether every row shown is selected. */
export function hasEvery(selected: Array<string>, rows: Array<TableRow>): boolean {
	return rows.length > 0 && rows.every((row) => selected.includes(row.id));
}

/** Whether some of the rows shown are selected, and not all. */
export function hasSome(selected: Array<string>, rows: Array<TableRow>): boolean {
	return !hasEvery(selected, rows) && rows.some((row) => selected.includes(row.id));
}

/** What the message row says, or nothing with no such row. While it loads, an old error isn't shown. */
export function messageState(
	loading: boolean,
	error: string | undefined,
	count: number,
): "loading" | "error" | "empty" | undefined {
	if (loading) {
		return count ? undefined : "loading";
	}
	if (error) {
		return "error";
	}
	return count ? undefined : "empty";
}

/** What people were last told about a table. */
export interface TableState {
	/** The sort they know the rows are in. One that still waits for its rows isn't here yet. */
	sort: string;
	loading: boolean;
	error: string;
	count: number;
}

/** The texts a change can say. */
export interface TableTexts {
	ascending: string;
	descending: string;
	loading: string;
	loaded: string;
	empty: string;
}

/** A table's state, in the words `settle` compares. */
export function tableState(
	sort: TableSort | undefined,
	loading: boolean,
	error: string | undefined,
	count: number,
): TableState {
	return { sort: sort ? `${sort.direction} ${sort.key}` : "", loading, error: error ?? "", count };
}

/** What a sort says, or nothing with none, or one on a column that isn't there. */
export function sortMessage(
	sort: TableSort | undefined,
	columns: Array<TableColumn>,
	texts: TableTexts,
): string {
	const column = columns.find((candidate) => candidate.key === sort?.key);
	if (!sort || !column) {
		return "";
	}
	return fill(
		sort.direction === "ascending" ? texts.ascending : texts.descending,
		"label",
		column.label,
	);
}

/**
 * What a change says, one message or nothing, and what people know after it. While the table loads,
 * and after a failure, a new sort waits for its rows. One the app takes back by then is never said. A
 * failure is said each time loading ends in one, even with the same words.
 */
export function settle(
	from: TableState,
	to: TableState,
	sorted: string,
	texts: TableTexts,
): { message: string; state: TableState } {
	const waiting = { ...to, sort: from.sort };
	if (to.loading) {
		return { message: from.loading ? "" : texts.loading, state: waiting };
	}
	if (to.error && (from.loading || to.error !== from.error)) {
		return { message: to.error, state: waiting };
	}
	const sort = to.sort === from.sort ? "" : sorted;
	// Rows came or went, or the table is back from loading or from a failure.
	const back = !to.error && (from.loading || from.error !== "" || !to.count !== !from.count);
	if (!back) {
		return { message: sort, state: to };
	}
	const loaded = sort || fill(texts.loaded, "count", String(to.count));
	return { message: to.count ? loaded : texts.empty, state: to };
}

/** What's wrong with a table's data, for whoever writes the app, one problem per line. */
export function tableProblems(
	caption: string,
	columns: Array<TableColumn>,
	rows: Array<TableRow>,
): string {
	const problems: Array<string> = [];
	if (!caption.trim()) {
		problems.push(
			"[ITable] has no caption, so screen readers can't say what it holds: give it one.",
		);
	}
	for (const { key, label } of columns) {
		if (!label.trim()) {
			problems.push(
				`[ITable] has no label for the column "${key}": give it one, and hiddenLabel to hide it from sight.`,
			);
		}
	}
	for (const key of repeated(columns.map((column) => column.key))) {
		problems.push(`[ITable] has two columns with the key "${key}": give each its own.`);
	}
	for (const id of repeated(rows.map((row) => row.id))) {
		problems.push(
			`[ITable] has two rows with the id "${id}", so selecting one selects both: give each its own.`,
		);
	}
	return problems.join("\n");
}

/** The values that are in the list more than once, each one time. */
function repeated(values: Array<string>): Set<string> {
	const seen = new Set<string>();
	return new Set(values.filter((value) => seen.size === seen.add(value).size));
}
