import { deepStrictEqual, strictEqual } from "node:assert";
import { test } from "node:test";

import type { DataTableQuery, DataTableRow, DataTableSort } from "../types.ts";
import {
	fill,
	pageAfter,
	searchMessage,
	selectedIn,
	sortText,
	tableColumns,
	viewOf,
} from "./data.ts";
import type { SearchState } from "./data.ts";

type Row = DataTableRow & Partial<Record<string, unknown>>;

const COLUMNS = [
	{ key: "name", label: "Name" },
	{ key: "amount", label: "Amount" },
];
const row = (id: string, name?: unknown, amount?: unknown): Row => ({ id, name, amount });

/** The page of some rows, with every setting left at its default but the ones given. */
const view = (rows: Array<Row>, settings: Partial<DataTableQuery<Row>> = {}) =>
	viewOf({
		columns: COLUMNS,
		rows,
		query: "",
		sort: undefined,
		page: 1,
		pageSize: 10,
		locale: "en-US",
		...settings,
	});
const ids = (rows: Array<Row>, settings?: Partial<DataTableQuery<Row>>) =>
	view(rows, settings).rows.map(({ id }) => id);
const by = (key: string, direction: DataTableSort["direction"] = "ascending") => ({
	sort: { key, direction },
});
const many = (count: number) =>
	Array.from({ length: count }, (_, n) => row(`r${n}`, `Row ${n}`, n));

await test("search: ignores case, accents and spaces around the words", () => {
	const people = [row("a", "Zoë Ångström"), row("b", "Zack"), row("c", "José")];
	deepStrictEqual(ids(people, { query: "  ZOE ang" }), ["a"]);
	deepStrictEqual(ids(people, { query: "jose" }), ["c"]);
	deepStrictEqual(ids(people, { query: "JOSÉ" }), ["c"]);
	// The same letter, as one character and as two.
	deepStrictEqual(ids([row("a", "e\u0301")], { query: "\u00E9" }), ["a"]);
});

await test("search: keeps the marks that make another letter in other scripts", () => {
	deepStrictEqual(ids([row("a", "कि"), row("b", "क")], { query: "कि" }), ["a"]);
});

await test("search: reads only the columns shown, and the ones that let it", () => {
	const rows = [{ ...row("a", "Ada", 12), secret: "needle" }, row("b", "needle", 3)];
	deepStrictEqual(ids(rows, { query: "needle" }), ["b"]);
	deepStrictEqual(ids(rows, { query: "12" }), ["a"]);
	const columns = [{ key: "name", label: "Name", searchable: false }, COLUMNS[1]!];
	deepStrictEqual(ids(rows, { query: "needle", columns }), []);
	deepStrictEqual(ids(rows, { query: "", columns }), ["a", "b"]);
});

await test("search: takes what people type as text, and never finds one across two cells", () => {
	const rows = [
		row("a", "a.b"),
		row("b", "axb"),
		row("c", "null"),
		row("d", null),
		row("e", "x", "y"),
	];
	deepStrictEqual(ids(rows, { query: "a.b" }), ["a"]);
	deepStrictEqual(ids(rows, { query: "(" }), []);
	deepStrictEqual(ids(rows, { query: "null" }), ["c"]);
	deepStrictEqual(ids(rows, { query: "undefined" }), []);
	deepStrictEqual(ids(rows, { query: "xy" }), []);
});

await test("sort: puts numbers in number order, both ways", () => {
	const rows = [row("a", "", 10), row("b", "", 9), row("c", "", -1), row("d", "", 9.5)];
	deepStrictEqual(ids(rows, by("amount")), ["c", "b", "d", "a"]);
	deepStrictEqual(ids(rows, by("amount", "descending")), ["a", "d", "b", "c"]);
});

await test("sort: puts text in the language's order, and the numbers in it in number order", () => {
	const rows = [
		row("z", "Zoe"),
		row("a", "Ärla"),
		row("b", "bo"),
		row("i", "Item 10"),
		row("j", "Item 9"),
	];
	deepStrictEqual(ids(rows, by("name")), ["a", "b", "j", "i", "z"]);
	deepStrictEqual(ids(rows, { ...by("name"), locale: "sv" }), ["b", "j", "i", "z", "a"]);
});

await test("sort: puts empty values last both ways", () => {
	const rows = [
		row("null", null),
		row("b", "b"),
		row("none"),
		row("blank", ""),
		row("nan", Number.NaN),
		row("a", "a"),
	];
	const empty = ["null", "none", "blank", "nan"];
	deepStrictEqual(ids(rows, by("name")), ["a", "b", ...empty]);
	deepStrictEqual(ids(rows, by("name", "descending")), ["b", "a", ...empty]);
});

await test("sort: puts numbers before text in a column with both, and keeps ties in order", () => {
	const rows = [row("t", "text"), row("n", 5), row("x", "1"), row("m", 40)];
	deepStrictEqual(ids(rows, by("name")), ["n", "m", "x", "t"]);
	const ties = [row("1", "a"), row("2", "a"), row("3", "a")];
	deepStrictEqual(ids(ties, by("name", "descending")), ["1", "2", "3"]);
	const endless = [row("1", Infinity), row("2", Infinity), row("3", -Infinity)];
	deepStrictEqual(ids(endless, by("name")), ["3", "1", "2"]);
});

await test("sort: leaves the rows alone for a column that isn't there, and never changes the app's list", () => {
	const rows = [row("b", "b"), row("a", "a")];
	deepStrictEqual(ids(rows, by("gone")), ["b", "a"]);
	// A field the rows have, with no column to show its order.
	const hidden = [
		{ ...row("b"), rank: 2 },
		{ ...row("a"), rank: 1 },
	];
	deepStrictEqual(ids(hidden, by("rank")), ["b", "a"]);
	deepStrictEqual(ids(rows, by("name")), ["a", "b"]);
	deepStrictEqual(
		rows.map(({ id }) => id),
		["b", "a"],
	);
});

await test("page: cuts the page after the search and the sort, and counts them all", () => {
	const { rows, count, pages } = view(many(23), { ...by("amount", "descending"), page: 3 });
	deepStrictEqual(
		rows.map(({ id }) => id),
		["r2", "r1", "r0"],
	);
	deepStrictEqual([count, pages], [23, 3]);
	deepStrictEqual([view([]).count, view([]).pages], [0, 1]);
});

await test("page: goes to the nearest page there is, whatever number comes in", () => {
	const rows = many(23);
	strictEqual(ids(rows, { page: 99 })[0], "r20");
	for (const page of [0, -4, Number.NaN, Number.NEGATIVE_INFINITY]) {
		strictEqual(ids(rows, { page })[0], "r0", String(page));
	}
	strictEqual(ids(rows, { page: 2.7 })[0], "r10");
	strictEqual(ids(rows, { page: Number.POSITIVE_INFINITY })[0], "r20");
});

await test("page: takes 10 rows for a size that isn't one, and all of them for Infinity", () => {
	for (const pageSize of [0, -5, 0.5, Number.NaN]) {
		deepStrictEqual([view(many(23), { pageSize }).pages], [3], String(pageSize));
	}
	// A size between two numbers is the lower one on every page, and in the count of pages.
	deepStrictEqual(ids(many(23), { pageSize: 4.9, page: 2 }), ["r4", "r5", "r6", "r7"]);
	strictEqual(view(many(23), { pageSize: 4.9 }).pages, 6);
	const all = view(many(23), { pageSize: Number.POSITIVE_INFINITY });
	deepStrictEqual([all.rows.length, all.pages], [23, 1]);
});

await test("selected: gives each id once, for the rows that are still there", () => {
	deepStrictEqual(selectedIn(["r2", "gone", "r0", "r2"], many(3)), ["r2", "r0"]);
	deepStrictEqual(selectedIn([], many(3)), []);
});

await test("columns: can be sorted unless they say not, and only once a script runs", () => {
	const columns = [COLUMNS[0]!, { key: "actions", label: "Actions", sortable: false }];
	const sortable = (live: boolean) => tableColumns(columns, live).map((column) => column.sortable);
	deepStrictEqual(sortable(true), [true, false]);
	deepStrictEqual(sortable(false), [false, false]);
});

await test("fill: puts the value in as it is", () => {
	strictEqual(fill("{count} of {count}", "count", "$&"), "$& of $&");
});

// The Table says its own rows come, go, load and fail. So the frame says the rest: a search that
// leaves some rows, where there were some.
await test("what people hear: the frame says a search's count only where the Table says nothing", () => {
	const state = (change: Partial<SearchState> = {}): SearchState => ({
		query: "",
		count: 50,
		loading: false,
		error: "",
		...change,
	});
	const said = (from: Partial<SearchState>, to: Partial<SearchState>) =>
		searchMessage(state(from), state(to), "{count} rows");
	strictEqual(said({}, { query: "a", count: 3 }), "3 rows");
	strictEqual(said({ query: "a", count: 3 }, {}), "50 rows");
	// The Table says these: no rows, rows again, and the end of loading and of a failure.
	strictEqual(said({}, { query: "a", count: 0 }), "");
	strictEqual(said({ query: "a", count: 0 }, {}), "");
	strictEqual(said({}, { query: "a", count: 3, loading: true }), "");
	strictEqual(said({ loading: true }, { query: "a", count: 3 }), "");
	strictEqual(said({ error: "Offline" }, { query: "a", count: 3 }), "");
	strictEqual(said({}, { query: "a", count: 3, error: "Offline" }), "");
	// A failure that was there before is old news, and the search isn't.
	strictEqual(said({ error: "Offline" }, { query: "a", count: 3, error: "Offline" }), "3 rows");
	// Nothing new to say.
	strictEqual(said({ query: "a", count: 3 }, { query: "ab", count: 3 }), "");
	strictEqual(said({}, { count: 51 }), "");
});

await test("a new search or a new order starts on its first page, unless the page moves with it", () => {
	const at = (query: string, sort: string, page: number, pages = 9) => ({
		query,
		sort,
		page,
		pages,
	});
	strictEqual(pageAfter(at("", "", 3), at("ada", "", 3)), 1);
	strictEqual(pageAfter(at("", "", 3), at("", "name ascending", 3)), 1);
	strictEqual(pageAfter(at("", "name ascending", 3), at("", "name descending", 3)), 1);
	// The app sets a search, or an order, and a page of it at once, as from an address.
	strictEqual(pageAfter(at("", "", 3), at("ada", "", 2)), 2);
	strictEqual(pageAfter(at("", "", 3), at("", "name ascending", 4)), 4);
	strictEqual(pageAfter(at("", "", 3), at("", "", 4)), 4);
});

await test("a page past the last one becomes the last", () => {
	const at = (page: number, pages: number) => ({ query: "", sort: "", page, pages });
	strictEqual(pageAfter(at(5, 9), at(5, 2)), 2);
	strictEqual(pageAfter(at(5, 9), at(5, 1)), 1);
	strictEqual(pageAfter(at(2, 9), at(2, 9)), 2);
});

await test("says an order as one word, and none as nothing", () => {
	strictEqual(sortText({ key: "name", direction: "descending" }), "name descending");
	strictEqual(sortText(undefined), "");
});
