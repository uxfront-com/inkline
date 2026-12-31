import { computed, defineModel, defineSlots, ref, watch } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { checkboxFieldRecipe, checkboxRecipe, tableRecipe } from "virtual:styleframe";

import ICheckboxBase from "../../checkbox/headless/ICheckboxBase.uf.tsx";
import ICheckbox from "../../checkbox/styled/ICheckbox.uf.tsx";
import { hasEvery, hasSome, idsShown, sameIds, selectShown } from "../data";
import ITableBase from "../headless/ITableBase.uf.tsx";
import type { TableCellRow, TableColumn, TableProps, TableRow, TableSort } from "../types.ts";

/**
 * The styled Table: the headless table with the theme's table recipe, and a Checkbox in each row when
 * people can select them. It takes `columns` and `rows` as data, and a `cell` slot for anything richer
 * than text. It scrolls sideways in a region of its own when it's wider than its place. A press on a
 * sortable header changes `sort`, and your app orders the rows. `data-size` shows the size in effect,
 * `md` by default.
 *
 * It fills every slot itself, since Angular loses the props of a slot that's passed on as it is.
 */
export default function ITable<Row extends TableRow>({
	id,
	caption,
	columns,
	rows,
	size = "md",
	color = "neutral",
	variant = "line",
	striped = false,
	selectable = false,
	stickyHeader = false,
	stickyColumn = false,
	loading = false,
	error,
	selectLabel = "Select {label}",
	selectAllLabel = "Select all rows",
	ascendingLabel = "Sorted by {label}, ascending",
	descendingLabel = "Sorted by {label}, descending",
	emptyLabel = "Nothing to show",
	loadingLabel = "Loading",
	loadedLabel = "{count} rows",
}: TableProps<Row>) {
	const sort = defineModel<TableSort | undefined>("sort");
	const selected = defineModel<Array<string>>("selected", { default: [] });
	const slots = defineSlots<{
		/** A cell's content, when it's more than its value as text. */
		cell?(props: { row: TableCellRow<Row>; column: TableColumn; value: string }): Element;
		/** A header's content, in place of its label. In a sortable column, it goes in the button. */
		header?(props: { column: TableColumn }): Element;
		/** What the table shows with no rows, in place of `emptyLabel`. */
		empty?(): Element;
		/** What it shows after a failure, in place of the message, like the message and "Try again". */
		errorContent?(props: { message: string }): Element;
	}>();
	// What a watcher reads is computed first. Solid makes a new, untracked computation each time code
	// outside the markup reads a prop the page gave a condition, like `rows={ready ? rows : []}`.
	const page = computed(() => rows);
	const every = computed(() => hasEvery(selected.value, rows));
	const chosen = computed(() => idsShown(selected.value, rows));
	// The rows' boxes bind the ids of the rows shown, since Svelte rebuilds the list it binds from the boxes in the page.
	const shown = ref<Array<string>>(idsShown(selected.value, rows));
	watch(
		() => chosen.value,
		(next) => {
			if (!sameIds(next, shown.value)) shown.value = next;
		},
	);
	// It reads the live value, which the watcher above has just put right, so keep the two in this order.
	// React hands a watcher the last render's value, which looks like a press when the rows change twice.
	watch(
		() => shown.value,
		() => {
			if (!sameIds(shown.value, chosen.value))
				selected.value = selectShown(selected.value, page.value, shown.value);
		},
	);
	// The header's box. A model binds only to a ref, so this one follows the rows, and writes them when pressed.
	const everyRow = ref<boolean>(hasEvery(selected.value, rows));
	watch(
		() => every.value,
		(next) => {
			everyRow.value = next;
		},
	);
	// It reads the live value too, so it also stays below the watcher that copies.
	watch(
		() => everyRow.value,
		() => {
			if (everyRow.value !== every.value)
				selected.value = selectShown(
					selected.value,
					page.value,
					everyRow.value ? page.value.map((row) => row.id) : [],
				);
		},
	);
	return (
		<ITableBase
			class={tableRecipe({ color, variant, size })}
			data-striped={striped ? "" : undefined}
			id={id}
			caption={caption}
			columns={columns}
			rows={rows}
			size={size}
			selectable={selectable}
			stickyHeader={stickyHeader}
			stickyColumn={stickyColumn}
			loading={loading}
			error={error}
			selectLabel={selectLabel}
			selectAllLabel={selectAllLabel}
			ascendingLabel={ascendingLabel}
			descendingLabel={descendingLabel}
			emptyLabel={emptyLabel}
			loadingLabel={loadingLabel}
			loadedLabel={loadedLabel}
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
				check: (scope) => (
					<>
						{/* These read the table's own `selected`, and not the slot's `checked`, which a component
						in a slot reads once on Qwik. A row's box looks like an `ICheckbox`, and binds a list. */}
						{scope.id ? (
							<ICheckboxBase class={checkboxRecipe({ size })} data-size={size}>
								<input
									class={checkboxFieldRecipe({ color, size })}
									type="checkbox"
									data-slot="box"
									value={scope.id}
									aria-label={scope.label}
									v-model={shown.value}
								/>
								<svg data-slot="indicator" viewBox="0 0 16 16" aria-hidden="true">
									<path data-mark="check" d="M3.5 8.5 6.5 11.5 12.5 4.5" />
									<path data-mark="dash" d="M4 8h8" />
								</svg>
							</ICheckboxBase>
						) : (
							<ICheckbox
								color={color}
								size={size}
								ariaLabel={scope.label}
								indeterminate={hasSome(selected.value, rows)}
								v-model:checked={everyRow.value}
							/>
						)}
					</>
				),
				empty: () => <>{slots.empty?.() ?? emptyLabel}</>,
				errorContent: (scope) => (
					<>{slots.errorContent?.({ message: scope.message }) ?? scope.message}</>
				),
			}}
		</ITableBase>
	);
}
