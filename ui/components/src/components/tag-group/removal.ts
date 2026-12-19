// What a Tag Group does in the page when a tag goes, with no framework in it: which remove button was
// pressed, where focus goes once the tag has gone, and what the live region says. A group calls it
// with its root element and its tags, and only `ITagGroupBase` imports it.
//
// The group never removes a tag itself. It fires `remove`, and the tag stays until whatever owns the
// list drops it. Only then does focus move, and only a tag whose button was pressed is announced.

import { announce, prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { fillLabel } from "./label";
import type { TagGroupItem } from "./types.ts";

interface Group {
	/** The tags the group last rendered, in order, so the labels of the ones that went are still here. */
	entries: Array<TagGroupItem>;
	/** The value of the tag that last held focus, while focus is in the group. */
	focused: string | undefined;
	/** The tags whose remove button was pressed and which are still in the list. */
	pressed: Set<string>;
	/** Whether the group has used the live region, so it lets go of it when it leaves. */
	speaks: boolean;
	controller: AbortController;
}

const groups = new WeakMap<Element, Group>();

/**
 * Starts tracking a group's tags and where focus is in it, from its root element. Returns the signal
 * that ends when the group leaves, for the group's own listeners.
 */
export function connectGroup(root: HTMLElement, tags: Array<TagGroupItem>): AbortSignal {
	disconnectGroup(root);
	const group: Group = {
		entries: [...tags],
		focused: undefined,
		pressed: new Set(),
		speaks: false,
		controller: new AbortController(),
	};
	groups.set(root, group);
	const { signal } = group.controller;
	root.addEventListener(
		"focusin",
		(event) => {
			group.focused = entryAt(root, group, event.target as Element | null)?.value;
		},
		{ signal },
	);
	root.addEventListener(
		"focusout",
		(event) => {
			const next = event.relatedTarget as Node | null;
			if (next && !root.contains(next)) {
				group.focused = undefined;
			}
		},
		{ signal },
	);
	return signal;
}

/** Stops tracking a group, once it leaves the page. */
export function disconnectGroup(root: HTMLElement): void {
	const group = groups.get(root);
	if (!group) {
		return;
	}
	group.controller.abort();
	groups.delete(root);
	if (group.speaks) {
		releaseAnnouncer(root);
	}
}

/**
 * The tag whose remove button `target` is in, after a click in the group, or `undefined`. It counts
 * as pressed from then on, so it's announced once it goes.
 */
export function pressedTag(root: HTMLElement, target: Element | null): TagGroupItem | undefined {
	const group = groups.get(root);
	if (!group || !target?.closest('[data-slot="remove"]')) {
		return undefined;
	}
	const entry = entryAt(root, group, target);
	if (!entry) {
		return undefined;
	}
	group.pressed.add(entry.value);
	// The region is prepared on the first press, before there's something to say, since screen
	// readers miss a region that arrives with its text.
	if (!group.speaks) {
		group.speaks = true;
		prepareAnnouncer(root);
	}
	return entry;
}

/**
 * Settles the group once its new tags are in the page. When tags have gone and focus was on one of
 * them, or is nowhere after a press, it moves to the next removable tag's button, then the element
 * `fallbackFocus` names, then the previous removable tag's button, then the empty state, or the list
 * when the tags left can't be removed. Each tag that went after its button was pressed is announced
 * with `removedLabel`.
 */
export function settleGroup(
	root: HTMLElement,
	tags: Array<TagGroupItem>,
	removedLabel: string,
	fallbackFocus: string | undefined,
): void {
	const group = groups.get(root);
	if (!group) {
		return;
	}
	const previous = group.entries;
	group.entries = [...tags];
	const kept = new Set(tags.map((tag) => tag.value));
	const removed = previous.filter((entry) => !kept.has(entry.value));
	if (removed.length === 0) {
		return;
	}

	// Focus moves only when it was lost with the tag, or after a click in a browser that doesn't
	// focus buttons, like Safari. Anywhere else, like a dialog that asked first, it stays.
	const { activeElement, body } = root.ownerDocument;
	if (!activeElement || activeElement === body) {
		const anchor =
			removed.find((entry) => entry.value === group.focused) ??
			removed.find((entry) => group.pressed.has(entry.value));
		if (anchor) {
			moveFocus(root, previous, tags, previous.indexOf(anchor), fallbackFocus);
		}
	}

	for (const entry of removed) {
		if (group.pressed.delete(entry.value)) {
			announce(root, fillLabel(removedLabel, entry.label));
		}
	}
}

function moveFocus(
	root: HTMLElement,
	previous: Array<TagGroupItem>,
	tags: Array<TagGroupItem>,
	anchor: number,
	fallbackFocus: string | undefined,
): void {
	const list = root.querySelector<HTMLElement>(':scope > [data-slot="list"]');
	const items = list ? [...list.children] : [];
	const values = tags.map((tag) => tag.value);
	const button = (entry: TagGroupItem) =>
		items[values.indexOf(entry.value)]?.querySelector<HTMLElement>('button[data-slot="remove"]');
	const after = previous.slice(anchor + 1).filter((entry) => values.includes(entry.value));
	const before = previous
		.slice(0, anchor)
		.filter((entry) => values.includes(entry.value))
		.reverse();
	const fallback = fallbackFocus ? root.ownerDocument.getElementById(fallbackFocus) : null;
	const candidates = [...after.map(button), fallback, ...before.map(button)];
	if (candidates.some((candidate) => focus(candidate))) {
		return;
	}
	if (list) {
		// The list takes focus only for as long as it holds it, so it never stops a click or a Tab.
		list.setAttribute("tabindex", "-1");
		list.addEventListener("blur", () => list.removeAttribute("tabindex"), { once: true });
		list.focus();
		return;
	}
	root.querySelector<HTMLElement>(':scope > [data-slot="empty"]')?.focus();
}

/** Focuses `target`, and says whether it took focus: a disabled button gives way to the next. */
function focus(target: HTMLElement | null | undefined): boolean {
	if (!target) {
		return false;
	}
	target.focus();
	return target.ownerDocument.activeElement === target;
}

/** The tag whose item holds `target`, among the group's tags as it last rendered them. */
function entryAt(
	root: HTMLElement,
	group: Group,
	target: Element | null,
): TagGroupItem | undefined {
	const item = target?.closest('[data-slot="item"]');
	const list = root.querySelector(':scope > [data-slot="list"]');
	if (!item || !list || item.parentElement !== list) {
		return undefined;
	}
	return group.entries[[...list.children].indexOf(item)];
}
