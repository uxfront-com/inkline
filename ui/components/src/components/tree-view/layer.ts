// What a Tree View does in the page, with no framework in it: what a key or a press means, where focus
// goes when its row leaves, which branches need their items, and what the live region says. Only
// `ITreeViewBase` imports it, and only from its hooks, since Astro's package leaves the announcer out.
//
// It changes nothing the tree draws. Unframework refuses a component's callback in a module, so each
// function returns what the component should do.

import { announce, prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { createTypeahead } from "../../options/typeahead";
import type { Typeahead } from "../../options/typeahead";
import { focusAfter, LABELS, repeatedIds } from "./rows";
import type { BranchStatus, TreeRow } from "./rows";
import type { TreeViewItem, TreeViewLabels, TreeViewSelection } from "./types.ts";

/** What a key or a press asks for. Each one is an item's id, and `load` a branch to try again. */
export interface TreeAction {
	open?: Array<string>;
	close?: string;
	select?: string;
	load?: string;
}

interface Tree {
	typeahead: Typeahead;
	/** The rows and the statuses it last drew, to tell what changed. */
	rows: Array<TreeRow>;
	statuses: Map<string, BranchStatus>;
	/** The key of the row that has focus, or had it when it left the page. */
	focused: string;
	/** The branches whose load hasn't ended, so closing and opening one meanwhile asks for nothing. */
	asked: Set<string>;
	/** The mistakes it has warned about. */
	warned: Set<string>;
	controller: AbortController;
}

const ROW = '[role="treeitem"]';
// `Shift` isn't one of these, since it's a press of its own on the way to a capital or a `_`.
const ENDS_TYPING = new Set([
	"ArrowDown",
	"ArrowUp",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End",
	"Enter",
	"*",
]);

const trees = new WeakMap<Element, Tree>();

/**
 * Starts tracking a tree, from its root element. Returns the signal that ends when the tree leaves,
 * for its own listeners.
 */
export function connectTree(
	root: HTMLElement,
	rows: Array<TreeRow>,
	statuses: Map<string, BranchStatus>,
): AbortSignal {
	disconnectTree(root);
	const tree: Tree = {
		typeahead: createTypeahead(),
		rows,
		statuses,
		focused: "",
		asked: new Set(),
		warned: new Set(),
		controller: new AbortController(),
	};
	trees.set(root, tree);
	const { signal } = tree.controller;
	root.addEventListener(
		"focusin",
		(event) => {
			tree.focused = rowKey(event.target);
		},
		{ signal },
	);
	root.addEventListener(
		"focusout",
		(event) => {
			// Later, since a row that's taken away with focus on it says so before it's gone, and then
			// `settleTree` puts focus right. A row that's still there lost it to something else, unless
			// another row has had it since.
			const row = event.target as Element;
			const key = rowKey(row);
			queueMicrotask(() => {
				if (
					tree.focused === key &&
					row.isConnected &&
					!root.contains(root.ownerDocument.activeElement)
				) {
					tree.focused = "";
				}
			});
		},
		{ signal },
	);
	return signal;
}

/** Stops tracking a tree, once it leaves the page. */
export function disconnectTree(root: HTMLElement): void {
	const tree = trees.get(root);
	if (!tree) {
		return;
	}
	tree.controller.abort();
	tree.typeahead.reset();
	trees.delete(root);
	releaseAnnouncer(root);
}

/** The key of the row `target` is in, or an empty string. */
export function rowKey(target: EventTarget | null): string {
	return (target as Element | null)?.closest<HTMLElement>(ROW)?.dataset.key ?? "";
}

function focusRow(root: HTMLElement, key: string | undefined): void {
	// An id can hold anything, so the rows are compared rather than put in a selector.
	const row = [...root.querySelectorAll<HTMLElement>(ROW)].find((each) => each.dataset.key === key);
	row?.focus();
}

/** What a press on a row, or `Enter`, asks for. `part` is the chevron or the box, when it was on one. */
function press(row: TreeRow, selection: TreeViewSelection, part?: string): TreeAction {
	const { item } = row;
	if (!item) {
		return {};
	}
	if (row.status) {
		return row.status === "failed" ? { load: item.id } : {};
	}
	if (part === "check") {
		return { select: item.id };
	}
	const action: TreeAction = {};
	// With checkboxes, a press on a branch's name opens it, and its box is what checks it.
	if (part !== "toggle" && (selection === "single" || !row.branch)) {
		action.select = item.id;
	}
	if (row.branch && !row.open) {
		action.open = [item.id];
	} else if (row.branch && (part === "toggle" || !row.link)) {
		// A linked branch stays open as people follow it, so they see where they've gone.
		action.close = item.id;
	}
	return action;
}

/** What a click in the tree asks for. */
export function pressedRow(
	event: MouseEvent,
	rows: Array<TreeRow>,
	selection: TreeViewSelection,
): TreeAction {
	const row = rows.find((each) => each.key === rowKey(event.target));
	if (!row) {
		return {};
	}
	const part = (event.target as Element).closest<HTMLElement>(
		'[data-slot="toggle"], [data-slot="check"]',
	)?.dataset.slot;
	if (part) {
		// The chevron of a link opens the branch, and goes nowhere.
		event.preventDefault();
	} else if (row.link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
		// The link opens in a new tab or a window, and the tree stays as it was.
		return {};
	}
	return press(row, selection, part);
}

/** Moves focus for a key in the tree, and says what else it asks for. */
export function keyedRow(
	root: HTMLElement,
	event: KeyboardEvent,
	rows: Array<TreeRow>,
	selection: TreeViewSelection,
): TreeAction {
	const tree = trees.get(root);
	const key = rowKey(event.target);
	const index = rows.findIndex((each) => each.key === key);
	const row = rows[index];
	if (!tree || !row || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) {
		return {};
	}
	// Without this, a `Space` right after an arrow would count as typing, and pick nothing.
	if (ENDS_TYPING.has(event.key)) {
		tree.typeahead.reset();
	}
	const action = keyAction(root, event.key, rows, index, row, selection, tree.typeahead);
	if (!action) {
		return {};
	}
	event.preventDefault();
	return action;
}

/** What `key` does on `row`, or `undefined` for a key that's the browser's. */
function keyAction(
	root: HTMLElement,
	key: string,
	rows: Array<TreeRow>,
	index: number,
	row: TreeRow,
	selection: TreeViewSelection,
	typeahead: Typeahead,
): TreeAction | undefined {
	const rtl = getComputedStyle(root).direction === "rtl";
	const focus = (to: string | undefined): TreeAction => {
		focusRow(root, to);
		return {};
	};
	switch (key) {
		case "ArrowDown":
			return focus(rows[index + 1]?.key);
		case "ArrowUp":
			return focus(rows[index - 1]?.key);
		case "Home":
			return focus(rows[0]?.key);
		case "End":
			return focus(rows.at(-1)?.key);
		case rtl ? "ArrowLeft" : "ArrowRight":
			if (row.open) {
				return focus(rows[index + 1]?.key);
			}
			return row.branch && row.item ? { open: [row.item.id] } : {};
		case rtl ? "ArrowRight" : "ArrowLeft":
			return row.open && row.item ? { close: row.item.id } : focus(row.parent);
		case "Enter":
			// The browser follows a link, and the click it makes does the rest.
			return row.link ? undefined : press(row, selection);
		case "*":
			return {
				open: rows
					.filter((each) => each.parent === row.parent && each.branch && !each.open)
					.flatMap(({ item }) => item?.id ?? []),
			};
	}
	if (key === " " && !typeahead.typing()) {
		// On a message there's nothing to pick, so `Space` tries again, as it presses a button.
		return row.status || !row.item ? press(row, selection) : { select: row.item.id };
	}
	if (key.length !== 1) {
		return undefined;
	}
	const names = rows.map((each) => (each.status ? "" : (each.item?.label ?? "")));
	const found = typeahead.find(key, names, index);
	return focus(found === undefined ? undefined : rows[found]?.key);
}

/**
 * The branches on screen that are open, need their items and haven't asked, whoever opened them. Each
 * one counts as asked from then on, until its load ends.
 */
export function branchesToLoad(root: HTMLElement, rows: Array<TreeRow>): Array<string> {
	const tree = trees.get(root);
	return rows.flatMap(({ status, item }) =>
		tree && status === "loading" && item && !tree.asked.has(item.id) ? [askFor(root, item.id)] : [],
	);
}

/** Notes that a branch's items were asked for, so nothing asks again until that load ends. */
export function askFor(root: HTMLElement, id: string): string {
	trees.get(root)?.asked.add(id);
	// Long before the load ends, since screen readers only hear a region that was already there.
	prepareAnnouncer(root);
	return id;
}

/** Settles the tree once its new rows are in the page: focus that was lost with a row, then each load that ended. */
export function settleTree(
	root: HTMLElement,
	rows: Array<TreeRow>,
	statuses: Map<string, BranchStatus>,
	labels: Partial<TreeViewLabels> | undefined,
): void {
	const tree = trees.get(root);
	if (!tree) {
		return;
	}
	const { rows: previous, statuses: before } = tree;
	tree.rows = rows;
	tree.statuses = statuses;

	const { activeElement, body } = root.ownerDocument;
	if (tree.focused && (!activeElement || activeElement === body)) {
		focusRow(root, focusAfter(previous, rows, tree.focused));
	} else if (!root.contains(activeElement)) {
		// The app moved it as the row left, and there it stays.
		tree.focused = "";
	}

	const words = { ...LABELS, ...labels };
	for (const id of tree.asked) {
		const status = statuses.get(id);
		// A branch that failed before and still does is waiting for the app to clear `failed`.
		if (status === "loading" || (status === "failed" && before.get(id) === "failed")) {
			continue;
		}
		tree.asked.delete(id);
		const row = rows.find((each) => each.key === `item:${id}`);
		// Nothing to say about a branch people have closed since, or that's gone.
		if (!status || !row?.open || !row.item) {
			continue;
		}
		const { label, children = [] } = row.item;
		announce(
			root,
			status === "items"
				? loadedText(words.loaded, label, children.length)
				: `${label}: ${words[status]}`,
		);
	}
}

/** Fills `{label}` and `{count}`, with functions, since a `$` in a name would be read as a pattern. */
function loadedText(text: string, label: string, count: number): string {
	return text.replaceAll(/\{(label|count)\}/g, (_, name: string) =>
		name === "label" ? label : String(count),
	);
}

/** What's wrong with how the app uses the tree, each said once, for a warning in development. */
export function treeProblems(
	root: HTMLElement,
	items: Array<TreeViewItem>,
	rows: Array<TreeRow>,
	selection: TreeViewSelection,
): Array<string> {
	const problems = [...repeatedIds(items)].map(
		(id) => `has more than one item with the id "${id}", so it can't tell them apart.`,
	);
	if (!root.getAttribute("aria-label") && !root.getAttribute("aria-labelledby")) {
		problems.push(
			"has no name, so screen readers can't say what's in it: give it a label, or ariaLabelledby.",
		);
	}
	if (selection === "multiple" && rows.some(({ status, item }) => !status && item?.href)) {
		problems.push(
			'has items with an href and selection="multiple", where a press checks an item, so they aren\'t links.',
		);
	}
	const warned = trees.get(root)?.warned;
	return problems.filter((problem) => {
		const fresh = !warned?.has(problem);
		warned?.add(problem);
		return fresh;
	});
}
