import { computed, defineModel, defineSlots, onMounted, ref, watch } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IPaginationBase from "../../../../../../ui/components/src/components/pagination/headless/IPaginationBase.uf.tsx";
import ITableBase from "../../../../../../ui/components/src/components/table/headless/ITableBase.uf.tsx";
import type {
	DataTableBaseProps,
	DataTableCellRow,
	DataTableColumn,
	DataTableRow,
	DataTableSort,
} from "../types.ts";
import { fill, pageAfter, searchText, selectedIn, sortText, tableColumns, viewOf } from "./data";
import IDataTableBulkBase from "./IDataTableBulkBase.uf.tsx";
import IDataTableRootBase from "./IDataTableRootBase.uf.tsx";

// The whole data table with no look: the search, the bar of bulk actions, the table and its pages,
// inside the frame. It searches, sorts and pages the rows with `viewOf()`, and keeps the search, the
// sort, the page and the selection itself unless the app binds them.
//
// The controls need a script, so they're added once it runs. A server's page has the first rows and
// none of them, and so does Astro's, which runs no client code.
//
// It fills every slot itself, since Angular loses the props of a slot that's passed on as it is.
export default function IDataTableBase<Row extends DataTableRow>({
	id,
	caption,
	columns,
	rows,
	pageSize = 10,
	locale = "en-US",
	size,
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
}: DataTableBaseProps<Row>) {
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
			query={query.value}
			count={view.value.count}
			loading={loading}
			error={error}
			loadedLabel={loadedLabel}
		>
			{live.value ? (
				<div data-slot="toolbar">
					<input
						id={`${id}-search`}
						type="search"
						autocomplete="off"
						aria-label={fill(searchLabel, "caption", caption)}
						v-model={query.value}
					/>
				</div>
			) : null}
			{live.value && selectable ? (
				<IDataTableBulkBase data-slot="bulk" selected={chosen.value} selectedLabel={selectedLabel}>
					{{ actions: (scope) => <>{slots.bulk?.({ selected: scope.selected })}</> }}
				</IDataTableBulkBase>
			) : null}
			<ITableBase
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
									<button type="button" onClick={clearSearch}>
										{clearSearchLabel}
									</button>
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
			</ITableBase>
			{live.value ? (
				<IPaginationBase
					pages={view.value.pages}
					label={caption}
					previousLabel={previousLabel}
					nextLabel={nextLabel}
					pageLabel={pageLabel}
					changedLabel={changedLabel}

					v-model:page={page.value}
				/>
			) : null}
		</IDataTableRootBase>
	);
}
