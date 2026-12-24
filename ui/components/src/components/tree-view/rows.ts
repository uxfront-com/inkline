// What a tree shows, worked out from its items alone: the rows, the tab stop, where focus goes when a
// row leaves, and what's picked. Nothing here reads the page, so it's the same on the server and on
// Astro. It follows the Open Components Tree View's reference.

import type { TreeViewItem, TreeViewLabels, TreeViewSelection } from "./types.ts";

export const LABELS: TreeViewLabels = {
	loading: "Loading…",
	loaded: "{label}: {count} loaded",
	empty: "No items",
	failed: "Couldn't load. Try again",
};

/** What a branch has to show: its items, or a message in their place. */
export type BranchStatus = "items" | "loading" | "empty" | "failed";

export interface TreeRow {
	/** The same for as long as the row stands for the same thing, so it keeps its element, and focus. */
	key: string;
	/** Set on a message row, which stands where a branch's items would. */
	status?: Exclude<BranchStatus, "items">;
	/** The row's item. On a message row, the branch it's in, and nothing when the whole tree is empty. */
	item?: TreeViewItem;
	level: number;
	position: number;
	size: number;
	/** The key of the branch it's in, or an empty string at the top level. */
	parent: string;
	branch: boolean;
	open: boolean;
	/** Whether it's an `<a>`. A disabled item isn't one, and nor is one in a tree with checkboxes. */
	link: boolean;
}

const isBranch = (item: TreeViewItem) => item.children !== undefined || !!item.lazy;

function statusOf(item: TreeViewItem): BranchStatus {
	if (item.children) {
		return item.children.length > 0 ? "items" : "empty";
	}
	return item.failed ? "failed" : "loading";
}

const message = (row: Pick<TreeRow, "key" | "status" | "item" | "level" | "parent">): TreeRow => ({
	...row,
	position: 1,
	size: 1,
	branch: false,
	open: false,
	link: false,
});

/** Every row on screen, in order. What's in a closed branch has none, so nothing can reach it. */
export function rowsOf(
	items: Array<TreeViewItem>,
	expanded: Array<string>,
	selection: TreeViewSelection,
): Array<TreeRow> {
	if (items.length === 0) {
		return [message({ key: "status:", status: "empty", level: 1, parent: "" })];
	}
	const openIds = new Set(expanded);
	const rows: Array<TreeRow> = [];
	const keys = new Set<string>();
	// Svelte stops drawing a list with the same key twice, so an id that's repeated by mistake gets a
	// key of its own. The tree warns about it.
	function keyOf(key: string): string {
		const unique = keys.has(key) ? keyOf(`${key}+`) : key;
		keys.add(unique);
		return unique;
	}
	function walk(list: Array<TreeViewItem>, level: number, parent: string) {
		for (const [index, item] of list.entries()) {
			const key = keyOf(`item:${item.id}`);
			const branch = isBranch(item);
			const open = branch && openIds.has(item.id);
			const link = !!item.href && !item.disabled && selection !== "multiple";
			rows.push({
				key,
				item,
				level,
				position: index + 1,
				size: list.length,
				parent,
				branch,
				open,
				link,
			});
			if (!open) {
				continue;
			}
			const status = statusOf(item);
			if (status === "items") {
				walk(item.children ?? [], level + 1, key);
			} else {
				rows.push(
					message({
						key: keyOf(`status:${item.id}`),
						status,
						item,
						level: level + 1,
						parent: key,
					}),
				);
			}
		}
	}
	walk(items, 1, "");
	return rows;
}

/** The one row `Tab` reaches: the last one with focus, or else the first picked one on screen, or the first. */
export function tabStop(rows: Array<TreeRow>, focused: string, selected: Array<string>): string {
	if (rows.some((row) => row.key === focused)) {
		return focused;
	}
	const picked = new Set(selected.map((id) => `item:${id}`));
	return (rows.find((row) => picked.has(row.key)) ?? rows[0])?.key ?? "";
}

/**
 * Where focus goes when the rows change around the one that had it: it stays, or it goes from a
 * message to the first of the items that took its place, to the nearest branch above it that's still
 * on screen, or to the item now where its top-level one was, or the last.
 */
export function focusAfter(previous: Array<TreeRow>, next: Array<TreeRow>, key: string): string {
	const left = new Set(next.map((row) => row.key));
	const before = new Map(previous.map((row) => [row.key, row]));
	let row = before.get(key);
	if (!row || left.has(key)) {
		return key;
	}
	if (row.status) {
		const { parent } = row;
		const first = next.find((other) => other.parent === parent);
		if (first) {
			return first.key;
		}
	}
	while (row.parent) {
		if (left.has(row.parent)) {
			return row.parent;
		}
		const above = before.get(row.parent);
		if (!above) {
			break;
		}
		row = above;
	}
	const top = next.filter((other) => other.level === 1);
	return (top[row.position - 1] ?? top.at(-1))?.key ?? "";
}

/** The status of every branch in the tree, on screen or not, to tell when a load ends. */
export function statusesOf(
	items: Array<TreeViewItem>,
	statuses = new Map<string, BranchStatus>(),
): Map<string, BranchStatus> {
	for (const item of items) {
		if (isBranch(item)) {
			statuses.set(item.id, statusOf(item));
			statusesOf(item.children ?? [], statuses);
		}
	}
	return statuses;
}

/** The ids that more than one item has. */
export function repeatedIds(
	items: Array<TreeViewItem>,
	seen = new Set<string>(),
	repeated = new Set<string>(),
): Set<string> {
	for (const item of items) {
		(seen.has(item.id) ? repeated : seen).add(item.id);
		repeatedIds(item.children ?? [], seen, repeated);
	}
	return repeated;
}

export type Checked = "true" | "false" | "mixed";

/**
 * Reads `selected` in a tree with checkboxes: the ends that are checked, which are the items with
 * nothing inside them, and what each item's box shows. A branch's id stands for everything in it but
 * its disabled items.
 */
export function checksOf(
	items: Array<TreeViewItem>,
	selected: Array<string>,
): { ends: Set<string>; states: Map<string, Checked> } {
	const picked = new Set(selected);
	const ends = new Set<string>();
	const states = new Map<string, Checked>();
	function walk(item: TreeViewItem, inherited: boolean): Checked {
		const on = picked.has(item.id) || (inherited && !item.disabled);
		let state: Checked = on ? "true" : "false";
		if (item.children?.length) {
			const inside = item.children.map((child) => walk(child, on));
			state = inside.every((other) => other === inside[0]) ? (inside[0] ?? state) : "mixed";
		} else if (on) {
			ends.add(item.id);
		}
		states.set(item.id, state);
		return state;
	}
	for (const item of items) {
		walk(item, false);
	}
	return { ends, states };
}

/** The ends a press on an item's box changes: all the ones in it, less the disabled ones. */
function endsIn(item: TreeViewItem): Array<string> {
	if (item.disabled) {
		return [];
	}
	return item.children?.length ? item.children.flatMap(endsIn) : [item.id];
}

/** `selected` once an item is picked, or its box is pressed. The same array when that changes nothing. */
export function selectedAfter(
	items: Array<TreeViewItem>,
	item: TreeViewItem,
	selected: Array<string>,
	selection: TreeViewSelection,
): Array<string> {
	if (selection === "none" || item.disabled) {
		return selected;
	}
	if (selection === "single") {
		return selected.length === 1 && selected[0] === item.id ? selected : [item.id];
	}
	const changed = endsIn(item);
	if (changed.length === 0) {
		return selected;
	}
	const { ends, states } = checksOf(items, selected);
	const uncheck = changed.every((id) => ends.has(id));
	for (const id of changed) {
		if (uncheck) {
			ends.delete(id);
		} else {
			ends.add(id);
		}
	}
	// An id the tree doesn't know may be in a branch that hasn't loaded, so it stays.
	return [...new Set(selected.filter((id) => !states.has(id))), ...ends];
}

/** A row as the markup draws it. */
export interface RowView {
	/** The item its slots get. A message row has none to show, so read `status` first. */
	item: TreeViewItem;
	/** Set on a message row. */
	status?: TreeRow["status"];
	/** Its name: the item's label, or the message. */
	name: string;
	href?: string;
	level: number;
	position: number;
	size: number;
	/** One for each level above it. */
	guides: Array<number>;
	branch: boolean;
	open: boolean;
	/** Whether it has a box. */
	box: boolean;
	expanded?: "true" | "false";
	selected?: "true" | "false";
	checked?: Checked;
	current?: "page";
	disabled?: "true";
}

const NOTHING: RowView = {
	item: { id: "", label: "" },
	name: "",
	level: 1,
	position: 1,
	size: 1,
	guides: [],
	branch: false,
	open: false,
	box: false,
};

/** Every row as it's drawn, by its key, worked out once for each change. */
export function viewsOf(
	rows: Array<TreeRow>,
	items: Array<TreeViewItem>,
	selected: Array<string>,
	selection: TreeViewSelection,
	labels: Partial<TreeViewLabels> | undefined,
): Map<string, RowView> {
	const words = { ...LABELS, ...labels };
	const picked = new Set(selected);
	const checks = selection === "multiple" ? checksOf(items, selected).states : undefined;
	return new Map(
		rows.map((row): [string, RowView] => {
			const { key, status, level, position, size, branch, open, link } = row;
			const guides = Array.from({ length: level - 1 }, (_, index) => index);
			const place = { level, position, size, guides, branch, open };
			const { item = NOTHING.item } = row;
			if (status) {
				return [key, { ...place, item, status, name: words[status], box: false }];
			}
			const isPicked = picked.has(item.id);
			return [
				key,
				{
					...place,
					item,
					name: item.label,
					href: link ? item.href : undefined,
					box: selection === "multiple",
					expanded: branch ? (open ? "true" : "false") : undefined,
					selected: selection === "single" ? ariaSelected(isPicked, item) : undefined,
					checked: checks?.get(item.id),
					current: link && isPicked ? "page" : undefined,
					disabled: item.disabled ? "true" : undefined,
				},
			];
		}),
	);
}

/** An item people can't pick has no `aria-selected`, unless the app picked it. */
function ariaSelected(isPicked: boolean, item: TreeViewItem): "true" | "false" | undefined {
	if (isPicked) {
		return "true";
	}
	return item.disabled ? undefined : "false";
}

/** The row `key` stands for. A list that's a step behind asks for one that's gone, and gets an empty one. */
export const viewOf = (views: Map<string, RowView>, key: string): RowView =>
	views.get(key) ?? NOTHING;
