import type { TableRecipeProps } from "../../recipes.ts";

/** One row of data. The columns read the rest of its fields by their `key`. */
export interface TableRow {
	/** Tells the row from every other one, on this page and the next, and is what `selected` holds. */
	id: string;
}

/**
 * The row a `cell` slot is given: the app's own row type. An Angular template can't know it, and
 * reads any field there.
 */
export type TableCellRow<Row> = TableRow extends Row ? any : Row;

/** One column. The first one names each row. */
export interface TableColumn {
	/** The field of a row the column shows, and the column's own key. */
	key: string;
	/** The header's text, which also names its sort button. */
	label: string;
	/** `end` for numbers people compare, which moves the header along with them. */
	align?: "start" | "end";
	/** Puts a sort button in the header. The table asks for the sort, and your app does it. */
	sortable?: boolean;
	/** Hides the header's text from sight, and keeps it for screen readers. */
	hiddenLabel?: boolean;
}

/** The order the rows are in. */
export interface TableSort {
	/** The sorted column's key. */
	key: string;
	direction: "ascending" | "descending";
}

export interface TableBaseProps<Row extends TableRow> {
	/** The `<table>`'s id. The caption's is made from it, so the markup is the same on the server. */
	id: string;
	/** Names the table, in a `<caption>` people see. */
	caption: string;
	/** The columns, in order. The first one names each row. */
	columns: Array<TableColumn>;
	/** The rows, in order. The table shows them and never sorts, filters or changes them. */
	rows: Array<Row>;
	/** How roomy the rows are. `md` by default. */
	size?: "sm" | "md" | "lg";
	/** Puts a checkbox in every row, and one in the header for all the rows shown. */
	selectable?: boolean;
	/** Keeps the headers in view as the rows scroll under them, inside the table's own height. */
	stickyHeader?: boolean;
	/** Keeps the first column in view as the others scroll under it. */
	stickyColumn?: boolean;
	/** The rows are on their way. The ones there stay until then. */
	loading?: boolean;
	/** What went wrong, in words people can act on. */
	error?: string;
	/** Names each row's checkbox, where `{label}` is the row's first cell. `"Select {label}"` by default. */
	selectLabel?: string;
	/** Names the header's checkbox. `"Select all rows"` by default. */
	selectAllLabel?: string;
	/** What screen readers announce after a sort, where `{label}` is the column's label. */
	ascendingLabel?: string;
	/** The same, for a sort the other way round. */
	descendingLabel?: string;
	/** What the table says with no rows, `"Nothing to show"` by default. The `empty` slot takes its place. */
	emptyLabel?: string;
	/** What it says while the first rows load, and announces whenever some do. `"Loading"` by default. */
	loadingLabel?: string;
	/** What screen readers announce once the rows are there, where `{count}` is how many. */
	loadedLabel?: string;
}

export interface TableProps<Row extends TableRow>
	extends TableBaseProps<Row>, Pick<TableRecipeProps, "color" | "variant"> {
	/** Tints every other row. */
	striped?: boolean;
}
