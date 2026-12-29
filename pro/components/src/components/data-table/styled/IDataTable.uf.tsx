import { computed, defineModel, defineSlots, onMounted, ref, watch } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IInput from "../../../../../../ui/components/src/components/input/styled/IInput.uf.tsx";
import IPagination from "../../../../../../ui/components/src/components/pagination/styled/IPagination.uf.tsx";
import ITable from "../../../../../../ui/components/src/components/table/styled/ITable.uf.tsx";
import { fill, searchText, selectedIn, tableColumns, viewOf } from "../headless/data";
import IDataTableBulkBase from "../headless/IDataTableBulkBase.uf.tsx";
import IDataTableRootBase from "../headless/IDataTableRootBase.uf.tsx";
import type {
	DataTableCellRow,
	DataTableColumn,
	DataTableProps,
	DataTableRow,
	DataTableSort,
} from "../types.ts";

/**
 * The styled Data Table: a Table that searches, sorts and pages the rows itself, and lets people
 * select them for the actions you put in `bulk`. It takes every row and each column as data, and a
 * `cell` slot for anything richer than text. The search, the sort, the page and the selection each
 * work on their own, and bind to your state when you want them there.
 *
 * `@inkline-pro/<framework>` holds the behavior. This draws it, with Inkline's Input, Table,
 * Checkbox and Pagination.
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
		/** What the table shows with no rows, in place of `emptyLabel`. */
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
	const place = computed(() => ({ query: searchText(query.value), page: page.value }));
	let known = { query: searchText(query.value), page: page.value };

	onMounted(() => {
		live.value = true;
	});
	// A new search starts on its first page, unless the app moves to a page of it at the same time.
	watch(
		() => place.value,
		(next) => {
			const stale = next.query !== known.query && next.page === known.page;
			known = next;
			if (stale && next.page !== 1) page.value = 1;
		},
	);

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
					<IInput
						id={`${id}-search`}
						type="search"
						size={size}
						autocomplete="off"
						ariaLabel={fill(searchLabel, "caption", caption)}
						v-model:value={query.value}
					/>
				</div>
			) : null}
			{live.value && selectable ? (
				<IDataTableBulkBase data-slot="bulk" selected={chosen.value} selectedLabel={selectedLabel}>
					{{ actions: (scope) => <>{slots.bulk?.({ selected: scope.selected })}</> }}
				</IDataTableBulkBase>
			) : null}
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
				emptyLabel={emptyLabel}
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
					empty: () => <>{slots.empty?.() ?? emptyLabel}</>,
					errorContent: (scope) => (
						<>{slots.errorContent?.({ message: scope.message }) ?? scope.message}</>
					),
				}}
			</ITable>
			{live.value ? (
				<IPagination
					pages={view.value.pages}
					label={caption}
					previousLabel={previousLabel}
					nextLabel={nextLabel}
					pageLabel={pageLabel}
					changedLabel={changedLabel}
					size={size}
					v-model:page={page.value}
				/>
			) : null}
		</IDataTableRootBase>
	);
}
