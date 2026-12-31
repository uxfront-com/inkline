import {
	computed,
	defineModel,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { announce, prepareAnnouncer, releaseAnnouncer } from "../../../announcer/announcer";
import ICheckboxControlBase from "../../checkbox/headless/ICheckboxControlBase.uf.tsx";
import {
	cellRow,
	cellText,
	fill,
	hasEvery,
	hasSome,
	idsShown,
	messageState,
	nextSort,
	sameIds,
	selectShown,
	settle,
	sortMessage,
	tableProblems,
	tableState,
} from "../data";
import { followFocus, ignoreEmptySelectAll, measureRegion } from "../focus";
import type { TableBaseProps, TableCellRow, TableColumn, TableRow, TableSort } from "../types.ts";

// A native `<table>` in a region of its own that scrolls, so the page never does. The rows and cells
// stay in this one component, since a component whose root is a `<tr>` or a `<td>` breaks the table on
// Angular, which wraps each one in a host element. Whatever goes in a cell comes through `cell`.
//
// The table never sorts, filters or pages. A press on a header changes `sort`, and the app orders
// `rows`. `aria-sort` shows what `sort` says, so an app that keeps the old one shows no change.
//
// `id` goes on the `<table>`, and every attribute it doesn't declare on the root. On Astro, which runs
// no client code, the table renders in full, and its sort buttons and checkboxes do nothing.
export default function ITableBase<Row extends TableRow>({
	id,
	caption,
	columns,
	rows,
	size,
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
}: TableBaseProps<Row>) {
	const sort = defineModel<TableSort | undefined>("sort");
	const selected = defineModel<Array<string>>("selected", { default: [] });
	const slots = defineSlots<{
		/** A cell's content, when it's more than its value as text. */
		cell?(props: { row: TableCellRow<Row>; column: TableColumn; value: string }): Element;
		/** A header's content, in place of its label. In a sortable column, it goes in the button. */
		header?(props: { column: TableColumn }): Element;
		/** Replaces each checkbox, for a styled table. The one for every row shown has no `id`. */
		check?(props: { id: string; label: string; checked: boolean; indeterminate: boolean }): Element;
		/** What the table shows with no rows, in place of `emptyLabel`. */
		empty?(): Element;
		/** What it shows after a failure, in place of the message, like the message and "Try again". */
		errorContent?(props: { message: string }): Element;
	}>();
	const region = useTemplateRef<HTMLDivElement>();
	// A tab stop until the script knows better, so a wide table can be scrolled before it runs, and on Astro.
	const scrolls = ref(true);
	const first = computed<TableColumn>(() => columns[0] ?? { key: "", label: "" });
	// None until there are columns, since a cell slot is given one.
	const drawn = computed(() => (columns.length > 0 ? rows : []));
	const others = computed(() => columns.slice(1));
	const some = computed(() => hasSome(selected.value, rows));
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
	const shows = computed(() => messageState(loading, error, rows.length));
	const span = computed(() => columns.length + (selectable ? 1 : 0));
	const texts = computed(() => ({
		ascending: ascendingLabel,
		descending: descendingLabel,
		loading: loadingLabel,
		loaded: loadedLabel,
		empty: emptyLabel,
	}));
	const now = computed(() => tableState(sort.value, loading, error, rows.length));
	const sorted = computed(() => sortMessage(sort.value, columns, texts.value));
	const data = computed(() => ({ caption, columns, rows }));
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let observer: ResizeObserver | undefined;
	let unfollow: (() => void) | undefined;
	let warned = "";
	let known = tableState(sort.value, loading, error, rows.length);

	function onSort(key: string) {
		sort.value = nextSort(sort.value, key);
	}

	onMounted(() => {
		const el = region.value;
		if (!el) return;
		element = el;
		// The live region has to be in the page before the first message, and people get here first.
		el.addEventListener("focusin", () => prepareAnnouncer(el), { once: true });
		unfollow = followFocus(el);
		ignoreEmptySelectAll(el);
		const measure = () => {
			scrolls.value = measureRegion(el);
		};
		observer = new ResizeObserver(measure);
		observer.observe(el);
		if (el.firstElementChild) observer.observe(el.firstElementChild);
		el.addEventListener("focusout", () => queueMicrotask(measure));
		if (isDev) {
			warned = tableProblems(caption, columns, rows);
			if (warned) console.warn(warned, el);
		}
	});
	watch(
		() => [stickyHeader, stickyColumn],
		() => {
			if (element) scrolls.value = measureRegion(element);
		},
		{ flush: "post" },
	);
	watch(
		() => data.value,
		(next) => {
			if (isDev) {
				const problems = tableProblems(next.caption, next.columns, next.rows);
				if (problems && problems !== warned) console.warn(problems, element);
				warned = problems;
			}
		},
	);

	// Once the new rows are in the page. Each change says one polite message, or nothing.
	watch(
		() => now.value,
		(next) => {
			const change = settle(known, next, sorted.value, texts.value);
			known = change.state;
			if (element && change.message) announce(element, change.message);
		},
		{ flush: "post" },
	);
	onUnmounted(() => {
		observer?.disconnect();
		unfollow?.();
		if (element) releaseAnnouncer(element);
		element = undefined;
	});

	return (
		<div
			data-size={size}
			data-sticky-header={stickyHeader ? "" : undefined}
			data-sticky-column={stickyColumn ? "" : undefined}
			data-loading={loading ? "" : undefined}
		>
			<div
				ref={region}
				data-slot="scroll"
				role={scrolls.value ? "region" : undefined}
				aria-labelledby={scrolls.value ? `${id}-caption` : undefined}
				tabindex={scrolls.value ? 0 : undefined}
			>
				<table id={id} data-slot="table">
					<caption data-slot="caption">
						<span id={`${id}-caption`}>{caption}</span>
					</caption>
					<thead data-slot="head">
						<tr>
							{selectable ? (
								<td data-slot="check">
									{slots.check?.({
										id: "",
										label: selectAllLabel,
										checked: everyRow.value,
										indeterminate: some.value,
									}) ?? (
										<ICheckboxControlBase
											ariaLabel={selectAllLabel}
											indeterminate={some.value}
											v-model:checked={everyRow.value}
										/>
									)}
								</td>
							) : null}
							{columns.map((column) => (
								<th
									key={column.key}
									data-slot="column"
									scope="col"
									data-align={column.align}
									aria-sort={sort.value?.key === column.key ? sort.value?.direction : undefined}
								>
									{column.sortable ? (
										<button type="button" data-slot="sort" onClick={() => onSort(column.key)}>
											<span data-slot="label" data-hidden={column.hiddenLabel ? "" : undefined}>
												{slots.header?.({ column }) ?? column.label}
											</span>
											<svg data-slot="arrow" viewBox="0 0 16 16" aria-hidden="true">
												<path data-mark="up" d="M4.5 6.5 8 3l3.5 3.5" />
												<path data-mark="down" d="M4.5 9.5 8 13l3.5-3.5" />
											</svg>
										</button>
									) : (
										<>
											<span data-slot="label" data-hidden={column.hiddenLabel ? "" : undefined}>
												{slots.header?.({ column }) ?? column.label}
											</span>
											{/* A column that's sorted without a button, like on the server, shows its direction too. */}
											{sort.value?.key === column.key ? (
												<svg data-slot="arrow" viewBox="0 0 16 16" aria-hidden="true">
													<path data-mark="up" d="M4.5 6.5 8 3l3.5 3.5" />
													<path data-mark="down" d="M4.5 9.5 8 13l3.5-3.5" />
												</svg>
											) : null}
										</>
									)}
								</th>
							))}
						</tr>
					</thead>
					<tbody data-slot="body">
						{shows.value ? (
							<tr data-slot="message" data-state={shows.value}>
								<td colspan={span.value}>
									<div data-slot="content">
										{shows.value === "loading" ? (
											<>{loadingLabel}</>
										) : shows.value === "error" ? (
											<>{slots.errorContent?.({ message: error ?? "" }) ?? error}</>
										) : (
											<>{slots.empty?.() ?? emptyLabel}</>
										)}
									</div>
								</td>
							</tr>
						) : null}
						{drawn.value.map((row) => (
							<tr
								key={row.id}
								data-slot="row"
								data-selected={selectable && selected.value.includes(row.id) ? "" : undefined}
							>
								{selectable ? (
									<td data-slot="check">
										{slots.check?.({
											id: row.id,
											label: fill(selectLabel, "label", cellText(row, first.value.key)),
											checked: selected.value.includes(row.id),
											indeterminate: false,
										}) ?? (
											<input
												type="checkbox"
												data-slot="box"
												value={row.id}
												aria-label={fill(selectLabel, "label", cellText(row, first.value.key))}
												v-model={shown.value}
											/>
										)}
									</td>
								) : null}
								<th data-slot="name" scope="row" data-align={first.value.align}>
									{slots.cell?.({
										row: cellRow(row),
										column: first.value,
										value: cellText(row, first.value.key),
									}) ?? cellText(row, first.value.key)}
								</th>
								{others.value.map((column) => (
									<td key={column.key} data-slot="cell" data-align={column.align}>
										{slots.cell?.({
											row: cellRow(row),
											column,
											value: cellText(row, column.key),
										}) ?? cellText(row, column.key)}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
