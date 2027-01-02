/** One row of data. The columns read the rest of its fields by their `key`. */
export interface DataTableRow {
	/** Tells the row from every other one, and is what `selected` holds. */
	id: string;
}

/**
 * The row a `cell` slot is given: the app's own row type. An Angular template can't know it, and
 * reads any field there.
 */
export type DataTableCellRow<Row> = DataTableRow extends Row ? any : Row;

/** One column. The first one names each row. */
export interface DataTableColumn {
	/** The field of a row the column shows, and the column's own key. */
	key: string;
	/** The header's text, which also names its sort button. */
	label: string;
	/** `end` for numbers people compare, which moves the header along with them. */
	align?: "start" | "end";
	/** Set it to `false` for a column nobody sorts by, like one of buttons. */
	sortable?: boolean;
	/** Set it to `false` for a column the search leaves out. */
	searchable?: boolean;
	/** Hides the header's text from sight, and keeps it for screen readers. */
	hiddenLabel?: boolean;
}

/** The order the rows are in. */
export interface DataTableSort {
	/** The sorted column's key. */
	key: string;
	direction: "ascending" | "descending";
}

/** What `viewOf()` works out the page from. */
export interface DataTableQuery<Row extends DataTableRow> {
	columns: Array<DataTableColumn>;
	rows: Array<Row>;
	/** What people typed in the search. */
	query: string;
	sort: DataTableSort | undefined;
	/** The page people are on, from 1. */
	page: number;
	pageSize: number;
	/** The language text is sorted in, like `"en-US"`. */
	locale: string;
}

/** The page a data table shows. */
export interface DataTableView<Row extends DataTableRow> {
	/** The rows on the page, in order. */
	rows: Array<Row>;
	/** How many rows the search leaves, on all pages. */
	count: number;
	/** How many pages they take, at least 1. */
	pages: number;
}

export interface DataTableBaseProps<Row extends DataTableRow> {
	/** The `<table>`'s id. The other ids are made from it, so the markup is the same on the server. */
	id: string;
	/** Names the table, in a `<caption>` people see. */
	caption: string;
	/** The columns, in order. The first one names each row. */
	columns: Array<DataTableColumn>;
	/** Every row there is. The table searches, sorts and pages them, and never changes them. */
	rows: Array<Row>;
	/** How many rows a page holds. 10 by default. */
	pageSize?: number;
	/** The language text is sorted in. `"en-US"` by default. */
	locale?: string;
	/** How roomy the rows are. `md` by default. */
	size?: "sm" | "md" | "lg";
	/** Puts a checkbox in every row, and one in the header for the rows on the page. */
	selectable?: boolean;
	/** The rows are on their way. The ones there stay until then. */
	loading?: boolean;
	/** What went wrong, in words people can act on. */
	error?: string;
	/** Names the search field, where `{caption}` is the table's. `"Search {caption}"` by default. */
	searchLabel?: string;
	/** What the bar of bulk actions says, where `{count}` is how many rows are selected. */
	selectedLabel?: string;
	/** Names each row's checkbox, where `{label}` is the row's first cell. `"Select {label}"` by default. */
	selectLabel?: string;
	/** Names the header's checkbox. `"Select all rows"` by default. */
	selectAllLabel?: string;
	/** What screen readers announce after a sort, where `{label}` is the column's label. */
	ascendingLabel?: string;
	/** The same, for a sort the other way round. */
	descendingLabel?: string;
	/**
	 * What the table says with no rows and no search, `"Nothing to show"` by default. The `empty` slot
	 * takes its place.
	 */
	emptyLabel?: string;
	/** What it says when a search leaves no rows, above the button that clears it. */
	noMatchLabel?: string;
	/** The word on that button. `"Clear search"` by default. */
	clearSearchLabel?: string;
	/** What it says while the first rows load, and announces whenever some do. `"Loading"` by default. */
	loadingLabel?: string;
	/**
	 * What screen readers announce after a search and once rows have loaded, where `{count}` is how many
	 * there are on all pages. `"{count} rows"` by default.
	 */
	loadedLabel?: string;
	/** The word people see on the button for the page before. */
	previousLabel?: string;
	/** The word people see on the button for the page after. */
	nextLabel?: string;
	/** Names each page, where `{page}` stands for its number. Keep the number in it. */
	pageLabel?: string;
	/** What screen readers announce on a new page, with `{page}` and `{pages}` filled in. */
	changedLabel?: string;
}

export interface DataTableBulkBaseProps {
	/** The ids of the rows people selected. */
	selected?: Array<string>;
	/** What the bar says, where `{count}` is how many rows are selected. */
	selectedLabel?: string;
}

export interface DataTableRootBaseProps {
	/** What people typed in the search. */
	query: string;
	/** The page the table shows, from `viewOf()`. Its `count` is what screen readers hear. */
	view: DataTableView<DataTableRow>;
	/** The rows are on their way. */
	loading?: boolean;
	/** What went wrong. */
	error?: string;
	/** What screen readers announce after a search, where `{count}` is how many rows it leaves. */
	loadedLabel?: string;
}

/**
 * The props of the look's recipe, as Styleframe declares them for `dataTableRecipe`. They're written
 * here, since a project's `recipes.ts` belongs to the free components, and the recipe's test fails
 * when the two differ.
 */
export type DataTableRecipeProps = { size?: "sm" | "md" | "lg" };

export type DataTableProps<Row extends DataTableRow> = DataTableBaseProps<Row>;
