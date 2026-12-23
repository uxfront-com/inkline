import {
	computed,
	defineEmits,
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

import {
	askFor,
	branchesToLoad,
	connectTree,
	disconnectTree,
	keyedRow,
	pressedRow,
	rowKey,
	settleTree,
	treeProblems,
} from "../layer";
import type { TreeAction } from "../layer";
import { rowsOf, selectedAfter, statusesOf, tabStop, viewOf, viewsOf } from "../rows";
import type { TreeViewBaseProps, TreeViewItem } from "../types.ts";

// A tree of nested items, drawn as one flat list: every item on screen is a row straight under the root,
// with its level, position and set size on it, and what's in a closed branch isn't in the page. `rows.ts`
// works out the rows, and `layer.ts` does what the tree does in the page.
//
// The list is keyed by strings, and each row looks its data up in `views`. A list of new objects would
// make Solid build every row again, and focus would be lost. The wrapper around an item has no role,
// since with `role="none"` Safari no longer sees a tree. Each item has an `aria-label`, since VoiceOver
// misses a name made of several elements.
//
// The listeners are on the root, added once it's mounted, since Unframework refuses a key handler in the
// template here. On Astro, which runs no client code, the tree shows the branches `expanded` opens, its
// links work, and nothing opens or closes.
export default function ITreeViewBase({
	items,
	label,
	ariaLabelledby,
	selection = "single",
	size = "md",
	labels,
}: TreeViewBaseProps) {
	/** The ids of the open branches. */
	const expanded = defineModel<Array<string>>("expanded", { default: [] });
	/** The ids of what people picked. With `multiple`, they're the items with nothing inside them. */
	const selected = defineModel<Array<string>>("selected", { default: [] });
	const emit = defineEmits<{ load: [id: string] }>();
	const slots = defineSlots<{
		/** An item's icon, hidden from assistive technologies. */
		icon?(props: { item: TreeViewItem; open: boolean }): Element;
		/** How an item's name looks, when it's more than its `label`. Nothing in it can be pressed. */
		item?(props: { item: TreeViewItem; open: boolean; level: number }): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	const focused = ref("");
	const rows = computed(() => rowsOf(items, expanded.value, selection));
	const statuses = computed(() => statusesOf(items));
	const keys = computed(() => rows.value.map((row) => row.key));
	const views = computed(() => viewsOf(rows.value, items, selected.value, selection, labels));
	const stop = computed(() => tabStop(rows.value, focused.value, selected.value));

	function act(action: TreeAction) {
		if (action.load && element) emit("load", askFor(element, action.load));
		if (action.select) {
			const { item } = viewOf(views.value, `item:${action.select}`);
			const next = selectedAfter(items, item, selected.value, selection);
			// A press that changes nothing reports nothing.
			if (next !== selected.value) selected.value = next;
		}
		if (action.open?.length) expanded.value = [...expanded.value, ...action.open];
		if (action.close) expanded.value = expanded.value.filter((id) => id !== action.close);
	}

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		const signal = connectTree(el, rows.value, statuses.value);
		el.addEventListener(
			"focusin",
			(event) => {
				focused.value = rowKey(event.target);
			},
			{ signal },
		);
		el.addEventListener(
			"keydown",
			(event) => {
				act(keyedRow(el, event, rows.value, selection));
			},
			{ signal },
		);
		// As it comes down to the target, so a listener of the page's on the root, like a router's, sees
		// that a press on a link's chevron goes nowhere.
		el.addEventListener(
			"click",
			(event) => {
				act(pressedRow(event, rows.value, selection));
			},
			{ signal, capture: true },
		);
		for (const id of branchesToLoad(el, rows.value)) emit("load", id);
		if (isDev) {
			for (const problem of treeProblems(el, items, rows.value, selection)) {
				console.warn(`[ITreeView] ${problem}`, el);
			}
		}
	});

	// Once the new rows are in the page, so focus can land on what's left. What's on screen asks for its
	// items, and not the press that opened it, so a branch the app opened gets its items too.
	watch(
		() => [rows.value, statuses.value],
		() => {
			if (!element) return;
			settleTree(element, rows.value, statuses.value, labels);
			for (const id of branchesToLoad(element, rows.value)) emit("load", id);
			if (isDev) {
				for (const problem of treeProblems(element, items, rows.value, selection)) {
					console.warn(`[ITreeView] ${problem}`, element);
				}
			}
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (element) disconnectTree(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			role="tree"
			aria-label={label}
			aria-labelledby={ariaLabelledby}
			aria-multiselectable={selection === "multiple" ? "true" : undefined}
			data-size={size}
		>
			{keys.value.map((key) => (
				<div key={key} data-slot="row">
					{viewOf(views.value, key).href ? (
						<a
							role="treeitem"
							href={viewOf(views.value, key).href}
							data-slot="item"
							data-key={key}
							tabindex={key === stop.value ? 0 : -1}
							aria-label={viewOf(views.value, key).name}
							aria-level={viewOf(views.value, key).level}
							aria-posinset={viewOf(views.value, key).position}
							aria-setsize={viewOf(views.value, key).size}
							aria-expanded={viewOf(views.value, key).expanded}
							aria-selected={viewOf(views.value, key).selected}
							aria-current={viewOf(views.value, key).current}
						>
							{viewOf(views.value, key).guides.map((guide) => (
								<span key={guide} data-slot="guide" aria-hidden="true" />
							))}
							<span
								data-slot={viewOf(views.value, key).branch ? "toggle" : "spacer"}
								aria-hidden="true"
							/>
							{slots.icon ? (
								<span data-slot="icon" aria-hidden="true">
									{slots.icon?.({
										item: viewOf(views.value, key).item,
										open: viewOf(views.value, key).open,
									})}
								</span>
							) : null}
							<span data-slot="label">
								{slots.item?.({
									item: viewOf(views.value, key).item,
									open: viewOf(views.value, key).open,
									level: viewOf(views.value, key).level,
								}) ?? viewOf(views.value, key).name}
							</span>
						</a>
					) : (
						<div
							role="treeitem"
							data-slot={viewOf(views.value, key).status ? "status" : "item"}
							data-status={viewOf(views.value, key).status}
							data-key={key}
							tabindex={key === stop.value ? 0 : -1}
							aria-label={viewOf(views.value, key).name}
							aria-level={viewOf(views.value, key).level}
							aria-posinset={viewOf(views.value, key).position}
							aria-setsize={viewOf(views.value, key).size}
							aria-expanded={viewOf(views.value, key).expanded}
							aria-selected={viewOf(views.value, key).selected}
							aria-checked={viewOf(views.value, key).checked}
							aria-disabled={viewOf(views.value, key).disabled}
						>
							{viewOf(views.value, key).guides.map((guide) => (
								<span key={guide} data-slot="guide" aria-hidden="true" />
							))}
							<span
								data-slot={viewOf(views.value, key).branch ? "toggle" : "spacer"}
								aria-hidden="true"
							/>
							{viewOf(views.value, key).box ? <span data-slot="check" aria-hidden="true" /> : null}
							{slots.icon && !viewOf(views.value, key).status ? (
								<span data-slot="icon" aria-hidden="true">
									{slots.icon?.({
										item: viewOf(views.value, key).item,
										open: viewOf(views.value, key).open,
									})}
								</span>
							) : null}
							{viewOf(views.value, key).status ? (
								<span data-slot="label">{viewOf(views.value, key).name}</span>
							) : (
								<span data-slot="label">
									{slots.item?.({
										item: viewOf(views.value, key).item,
										open: viewOf(views.value, key).open,
										level: viewOf(views.value, key).level,
									}) ?? viewOf(views.value, key).name}
								</span>
							)}
						</div>
					)}
				</div>
			))}
		</div>
	);
}
