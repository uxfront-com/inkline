// What a Sidebar does in the page, with no framework in it. It tells the component with events on the
// root, since Qwik can't hand a component's function to a module.
import type { SidebarBlock } from "./state.ts";

/** The screen became small or wide. */
export const SCREEN = "inkline-sidebar-screen";
/** People followed a link in the Drawer. */
export const FOLLOW = "inkline-sidebar-follow";
/** People pressed a group on the rail. */
export const UNFOLD = "inkline-sidebar-unfold";

export interface SidebarScreen {
	/** Whether the bar shows, and the panel belongs in the Drawer. */
	small: boolean;
	/** Whether a fold draws the rail, whose names need a Tooltip. */
	wide: boolean;
}

/** How many frames to wait for a framework to draw a change, before giving up on it. */
const PATIENCE = 30;

interface Connection {
	controller: AbortController;
	/** What has focus in the sidebar, or had it until a fold hid it. */
	focused?: HTMLElement;
}
const connections = new WeakMap<HTMLElement, Connection>();

const part = (root: HTMLElement, name: string) =>
	root.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const shown = (el: Element | null | undefined) => !!el && el.checkVisibility();

/**
 * What the stylesheet draws, and never the screen's width, so the two always agree. With no Drawer there's
 * no bar to ask, and the fold button answers.
 */
export function screenOf(root: HTMLElement): SidebarScreen {
	const bar = part(root, "bar");
	const small = shown(bar);
	return { small, wide: bar ? !small : shown(part(root, "toggle")) };
}

export function connectSidebar(root: HTMLElement): AbortSignal {
	const connection: Connection = { controller: new AbortController() };
	connections.set(root, connection);
	const { signal } = connection.controller;

	let last: SidebarScreen | undefined;
	const read = () => {
		const screen = screenOf(root);
		if (signal.aborted || (last?.small === screen.small && last.wide === screen.wide)) return;
		last = screen;
		root.dispatchEvent(new CustomEvent(SCREEN, { detail: screen }));
	};
	// In the next frame, since the panel that moves changes the size this watches.
	const observer = new ResizeObserver(() => requestAnimationFrame(read));
	observer.observe(root);
	signal.addEventListener("abort", () => observer.disconnect());

	// Browsers take focus from what a fold hides, some before a framework says it has drawn the fold.
	root.addEventListener(
		"focusin",
		(event) => {
			connection.focused = event.target as HTMLElement;
		},
		{ signal },
	);
	root.addEventListener(
		"focusout",
		() => {
			if (shown(connection.focused)) connection.focused = undefined;
		},
		{ signal },
	);

	// On `window`, so a router that cancels the link's own navigation has had its turn. With a key held
	// down the page opens somewhere else, and people stay here.
	root.ownerDocument.defaultView?.addEventListener(
		"click",
		(event) => {
			const link = (event.target as Element).closest?.("a[href]");
			if (!link || !root.contains(link) || !link.closest("dialog")) return;
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			root.dispatchEvent(new CustomEvent(FOLLOW));
		},
		{ signal },
	);

	// On the rail a group has no room to open, so a press unfolds the sidebar, with the group open.
	root.addEventListener(
		"click",
		(event) => {
			const summary = (event.target as Element).closest?.<HTMLElement>("summary[data-group]");
			if (!summary || !root.hasAttribute("data-collapsed")) return;
			event.preventDefault();
			root.dispatchEvent(new CustomEvent(UNFOLD, { detail: summary.dataset.group }));
		},
		{ signal, capture: true },
	);
	return signal;
}

export function disconnectSidebar(root: HTMLElement): void {
	connections.get(root)?.controller.abort();
	connections.delete(root);
}

/** The groups in the page. An app's own `<details>`, in a slot, isn't one. */
const groupsIn = (root: ParentNode) =>
	[...root.querySelectorAll<HTMLElement>("details > summary[data-group]")].map((summary) => ({
		id: summary.dataset.group ?? "",
		details: summary.parentElement as HTMLDetailsElement,
	}));

/**
 * How people left each group before its component mounted. Vue and Svelte set `open` again as they start on
 * the server's markup, which would close a group people had opened. This module runs before they do, and
 * the browser says a group changed only after they've mounted.
 */
const leftAs = new WeakMap<Element, boolean>();
if (typeof document !== "undefined") {
	for (const { details } of groupsIn(document)) leftAs.set(details, details.open);
	document.addEventListener(
		"toggle",
		(event) => {
			const details = event.target as HTMLDetailsElement;
			if (details.localName === "details") leftAs.set(details, details.open);
		},
		{ capture: true },
	);
}

/** The groups that aren't as the component has them, since people pressed them before the script ran. */
export function changedGroups(
	root: HTMLElement,
	opened: Array<string>,
): Array<[group: string, open: boolean]> {
	return groupsIn(root)
		.map(({ id, details }): [string, boolean] => [id, leftAs.get(details) ?? details.open])
		.filter(([id, open]) => open !== opened.includes(id));
}

/** Runs `step` once a frame until it returns `true`. */
function untilDrawn(step: () => boolean): void {
	let left = PATIENCE;
	const next = () => {
		if (!step() && left-- > 0) requestAnimationFrame(next);
	};
	requestAnimationFrame(next);
}

/** After the browser opened a group on the rail: an app can keep the sidebar folded, and then it closes. */
export function closeOnRail(root: HTMLElement): void {
	let frames = 0;
	untilDrawn(() => {
		if (!root.hasAttribute("data-collapsed")) return true;
		if (++frames < 3) return false;
		for (const { details } of groupsIn(root)) details.open = false;
		return true;
	});
}

/** After a fold: if it hid what had focus, focus goes to the button that folds it. */
export function keepFocus(root: HTMLElement): void {
	const connection = connections.get(root);
	if (!connection?.focused || shown(connection.focused)) return;
	connection.focused = undefined;
	part(root, "toggle")?.focus();
}

/**
 * After the screen got wide with the Drawer open, the "Menu" button is gone too. So focus goes to the
 * current page's link, or its group's button while that's all that shows, or else the first link.
 */
export function focusCurrent(root: HTMLElement): void {
	untilDrawn(() => {
		if (!part(root, "panel") || root.querySelector("dialog[open], dialog [data-slot='panel']")) {
			return false;
		}
		for (const selector of ['[aria-current="page"]', "[aria-current]", "a[href]"]) {
			const target = [...root.querySelectorAll<HTMLElement>(selector)].find(shown);
			if (target) {
				target.focus();
				return true;
			}
		}
		return true;
	});
}

/** As the page loads: the list scrolls to the current page, and the page itself stays put. */
export function showCurrent(root: HTMLElement): void {
	const list = part(root, "content");
	const rail = root.hasAttribute("data-collapsed");
	const target = root.querySelector(rail ? "[aria-current]" : '[aria-current="page"]');
	if (!list || !target || !shown(target)) return;
	const box = list.getBoundingClientRect();
	const at = target.getBoundingClientRect();
	if (at.top < box.top || at.bottom > box.bottom) {
		list.scrollTop += at.top - box.top - (box.height - at.height) / 2;
	}
}

/** What's wrong with how a Sidebar is used, for a warning in development. */
export function sidebarProblems(
	root: HTMLElement,
	label: string,
	blocks: Array<SidebarBlock>,
	collapsible: boolean,
): Array<string> {
	const problems: Array<string> = [];
	if (!label.trim()) {
		problems.push(
			'has no name: give it a `label`, like "Workspace", that no other navigation on the page has.',
		);
	}
	const rows = blocks.flatMap((block) => block.rows);
	const ids = rows.flatMap((row) => [row.item.id, ...row.children.map((child) => child.link.id)]);
	const twice = ids.find((key, index) => ids.indexOf(key) !== index);
	if (twice !== undefined) {
		problems.push(
			`has two items with the id "${twice}": give each its own, since a group opens by it.`,
		);
	}
	const bare = rows.find((row) => {
		const item = root.ownerDocument.getElementById(`${root.id}-${row.key}`);
		const icon = item?.querySelector('[data-slot="icon"]');
		return !icon?.childElementCount && !icon?.textContent?.trim();
	});
	if (collapsible && bare) {
		problems.push(
			`folds to a rail of icons, and "${bare.label}" has none: give it one in the icon slot.`,
		);
	}
	return problems;
}
