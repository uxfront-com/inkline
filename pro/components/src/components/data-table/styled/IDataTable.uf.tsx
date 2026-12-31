import { computed, defineModel, defineSlots, onMounted, ref, watch } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { dataTableRecipe } from "virtual:styleframe";

import IButton from "../../../../../../ui/components/src/components/button/styled/IButton.uf.tsx";
import IInput from "../../../../../../ui/components/src/components/input/styled/IInput.uf.tsx";
import IPagination from "../../../../../../ui/components/src/components/pagination/styled/IPagination.uf.tsx";
import ITable from "../../../../../../ui/components/src/components/table/styled/ITable.uf.tsx";
import {
	fill,
	pageAfter,
	searchText,
	selectedIn,
	sortText,
	tableColumns,
	viewOf,
} from "../headless/data";
import IDataTableBulkBase from "../headless/IDataTableBulkBase.uf.tsx";
import IDataTableRootBase from "../headless/IDataTableRootBase.uf.tsx";
import type {
	DataTableCellRow,
	DataTableColumn,
	DataTableProps,
	DataTableRow,
	DataTableSort,
} from "../types.ts";

/** The pages beside the current one. With none, the most pages there are fit a phone's width. */
const PAGE_SIBLINGS = 0;

/**
 * The styled Data Table: a Table that searches, sorts and pages the rows itself, and lets people
 * select them for the actions you put in `bulk`. It takes every row and each column as data, and a
 * `cell` slot for anything richer than text. The search, the sort, the page and the selection each
 * work on their own, and bind to your state when you want them there.
 *
 * `@inkline-pro/<framework>` holds the behavior. This draws it in a frame of its own, with Inkline's
 * Input, Button, Table, Checkbox and Pagination. The title and the row count show before a script
 * runs, and the bar of bulk actions takes their place, so the rows never move. `data-size` shows the
 * size in effect, `md` by default.
 */
export default function IDataTable<Row extends DataTableRow>({
	id,
	caption,
	columns,
	rows,
	pageSize = 10,
	locale = "en-US",
	size = "md",
	selectable = false,
	loading = false,
	error,
	searchLabel = "Search {caption}",
	selectedLabel = "{count} selected",
	selectLabel = "Select {label}",
	selectAllLabel = "Select all rows",
	ascendingLabel = "Sorted by {label}, ascending",
	descendingLabel = "Sorted by {label}, descending",
	emptyLabel = "Nothing to show",
	loadingLabel = "Loading",
	loadedLabel = "{count} rows",
	noMatchLabel = "Nothing matches your search",
	clearSearchLabel = "Clear search",
	previousLabel = "Previous",
	nextLabel = "Next",
	pageLabel = "Page {page}",
	changedLabel = "Page {page}",
}: DataTableProps<Row>) {
	const query = defineModel<string>("query", { default: "" });
	const sort = defineModel<DataTableSort | undefined>("sort");
	const page = defineModel<number>("page", { default: 1 });
	const selected = defineModel<Array<string>>("selected", { default: [] });
	const slots = defineSlots<{
		/** The actions on the rows people selected, whose ids it's given. */
		bulk?(props: { selected: Array<string> }): Element;
		/** A cell's content, when it's more than its value as text. */
		cell?(props: { row: DataTableCellRow<Row>; column: DataTableColumn; value: string }): Element;
		/** A header's content, in place of its label. In a sortable column, it goes in the button. */
		header?(props: { column: DataTableColumn }): Element;
		/** What the table shows with no rows and no search, in place of `emptyLabel`. */
		empty?(): Element;
		/** What it shows after a failure, in place of the message, like the message and "Try again". */
		errorContent?(props: { message: string }): Element;
	}>();
	// Whether a script runs to answer the controls.
	const live = ref(false);
	const view = computed(() =>
		viewOf({
			columns,
			rows,
			query: query.value,
			sort: sort.value,
			page: page.value,
			pageSize,
			locale,
		}),
	);
	const shown = computed(() => tableColumns(columns, live.value));
	const chosen = computed(() => selectedIn(selected.value, rows));
	const searching = computed(() => searchText(query.value) !== "");
	const place = computed(() => ({
		query: searchText(query.value),
		sort: sortText(sort.value),
		page: page.value,
		pages: view.value.pages,
	}));
	let known = { query: searchText(query.value), sort: sortText(sort.value), page: page.value };

	onMounted(() => {
		live.value = true;
	});
	// Where a search, an order or new rows leave the page people were on.
	watch(
		() => place.value,
		(next) => {
			const target = pageAfter(known, next);
			known = next;
			if (target !== next.page) page.value = target;
		},
	);
	// The button that clears the search goes with it, so the search takes its focus.
	function clearSearch() {
		query.value = "";
		document.getElementById(`${id}-search`)?.focus();
	}

	return (
		<IDataTableRootBase
			class={dataTableRecipe({ size })}
			data-size={size}
			query={query.value}
			count={view.value.count}
			loading={loading}
			error={error}
			loadedLabel={loadedLabel}
		>
			{/* Before the toolbar, whose title it covers, so Tab reaches its actions before the search. */}
			{live.value && selectable ? (
				<IDataTableBulkBase data-slot="bulk" selected={chosen.value} selectedLabel={selectedLabel}>
					{{ actions: (scope) => <>{slots.bulk?.({ selected: scope.selected })}</> }}
				</IDataTableBulkBase>
			) : null}
			{/* There before a script runs, with the title, so the search moves nothing as it comes in. */}
			<div data-slot="toolbar">
				{/* The table's caption says the same to a screen reader, and the frame says the count. */}
				<div data-slot="title" aria-hidden="true">
					{caption}
					{rows.length > 0 ? <span data-slot="count">{view.value.count}</span> : null}
				</div>
				{live.value ? (
					<div data-slot="search">
						<IInput
							id={`${id}-search`}
							type="search"
							size={size}
							autocomplete="off"
							ariaLabel={fill(searchLabel, "caption", caption)}
							placeholder={fill(searchLabel, "caption", caption)}
							v-model:value={query.value}
						>
							{{
								leading: () => (
									<svg
										data-slot="glass"
										viewBox="0 0 16 16"
										width="16"
										height="16"
										aria-hidden="true"
									>
										<circle cx="7" cy="7" r="4.25" />
										<path d="m10.25 10.25 3.25 3.25" />
									</svg>
								),
							}}
						</IInput>
					</div>
				) : null}
			</div>
			<ITable
				id={id}
				caption={caption}
				columns={shown.value}
				rows={view.value.rows}
				size={size}
				selectable={live.value && selectable}
				loading={loading}
				error={error}
				selectLabel={selectLabel}
				selectAllLabel={selectAllLabel}
				ascendingLabel={ascendingLabel}
				descendingLabel={descendingLabel}
				emptyLabel={searching.value ? noMatchLabel : emptyLabel}
				loadingLabel={loadingLabel}
				loadedLabel={fill(loadedLabel, "count", String(view.value.count))}
				v-model:sort={sort.value}
				v-model:selected={selected.value}
			>
				{{
					cell: (scope) => (
						<>
							{slots.cell?.({ row: scope.row, column: scope.column, value: scope.value }) ??
								scope.value}
						</>
					),
					header: (scope) => <>{slots.header?.({ column: scope.column }) ?? scope.column.label}</>,
					empty: () => (
						<>
							{searching.value ? (
								<div data-slot="no-match">
									<span>{noMatchLabel}</span>
									<IButton
										size="sm"
										variant="outline"
										label={clearSearchLabel}
										onClick={clearSearch}
									/>
								</div>
							) : (
								(slots.empty?.() ?? emptyLabel)
							)}
						</>
					),
					errorContent: (scope) => (
						<>{slots.errorContent?.({ message: scope.message }) ?? scope.message}</>
					),
				}}
			</ITable>
			{live.value ? (
				<div data-slot="footer">
					<IPagination
						pages={view.value.pages}
						siblings={PAGE_SIBLINGS}
						label={caption}
						previousLabel={previousLabel}
						nextLabel={nextLabel}
						pageLabel={pageLabel}
						changedLabel={changedLabel}
						size={size}
						v-model:page={page.value}
					/>
				</div>
			) : null}
		</IDataTableRootBase>
	);
}
