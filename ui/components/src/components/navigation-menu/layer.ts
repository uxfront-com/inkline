// What a navigation menu does in the page beyond the browser's own popovers, with no framework in it.
// The browser opens and closes the folded list and each section from `popovertarget`, with no script.
// This places what's open, keeps `aria-expanded` on the sections' buttons, opens sections in place in
// the folded list, and closes what focus has left or a link was followed from.
//
// `aria-expanded` holds which sections are open, and the stylesheet decides whether the list is folded,
// so a breakpoint of the page's own works too.
import { startPosition } from "../../floating/position";

/** The space an open panel keeps from the screen's edge. */
const EDGE = 16;

interface Menu {
	/** Takes the listeners off. */
	controller: AbortController;
	/** Notices the list fold and unfold, whatever made it. */
	observer: ResizeObserver;
	folded: boolean;
	/** What stops placing each open element. */
	stops: Map<HTMLElement, () => void>;
}
const menus = new WeakMap<HTMLElement, Menu>();

const toggleOf = (nav: HTMLElement) =>
	nav.querySelector(':scope > [data-slot="toggle"]') as HTMLElement;
const listOf = (nav: HTMLElement) =>
	nav.querySelector(':scope > [data-slot="list"]') as HTMLElement;
const panelsOf = (nav: HTMLElement) =>
	Array.from(
		nav.querySelectorAll<HTMLElement>(
			':scope > [data-slot="list"] > [data-slot="item"] > [data-slot="panel"]',
		),
	);
const triggerOf = (panel: HTMLElement) => panel.previousElementSibling as HTMLElement;
/** Whether an element is in the panel's section: its button, or the panel itself. */
const inSection = (panel: HTMLElement, target: EventTarget | null) =>
	(panel.parentElement as HTMLElement).contains(target as Node | null);

/** Whether the list is behind its button. */
export function isFolded(nav: HTMLElement): boolean {
	return getComputedStyle(toggleOf(nav)).display !== "none";
}

const isShowing = (element: HTMLElement) => element.matches(":popover-open");
const isExpanded = (panel: HTMLElement) =>
	triggerOf(panel).getAttribute("aria-expanded") === "true";
const expand = (panel: HTMLElement, open: boolean) =>
	triggerOf(panel).setAttribute("aria-expanded", String(open));

/** Follows the navigation. It says whether the folded list is open, since people can open it before this runs. */
export function connectNavigation(nav: HTMLElement, open: boolean): boolean {
	const controller = new AbortController();
	const { signal } = controller;
	const menu: Menu = {
		controller,
		observer: new ResizeObserver(() => onLayout(nav, menu)),
		folded: isFolded(nav),
		stops: new Map(),
	};
	menus.set(nav, menu);
	menu.observer.observe(toggleOf(nav));

	// It doesn't bubble, so it's heard on its way down.
	nav.addEventListener("beforetoggle", (event) => onToggle(nav, menu, event), {
		signal,
		capture: true,
	});
	nav.addEventListener("click", (event) => onClick(nav, event), { signal });
	nav.addEventListener("keydown", (event) => onKeydown(nav, event), { signal });
	// On the page, since focus can also come from nowhere, like when the link that had it is gone.
	nav.ownerDocument.addEventListener("focusin", (event) => onFocusin(nav, event), { signal });

	const list = listOf(nav);
	if (isShowing(list)) {
		place(menu, list, toggleOf(nav));
	} else if (open && menu.folded) {
		list.showPopover();
	}
	for (const panel of panelsOf(nav)) {
		if (!isShowing(panel)) continue;
		expand(panel, true);
		if (!menu.folded) place(menu, panel, triggerOf(panel));
	}
	return isShowing(list);
}

export function disconnectNavigation(nav: HTMLElement): void {
	const menu = menus.get(nav);
	if (!menu) return;
	menu.controller.abort();
	menu.observer.disconnect();
	for (const stop of menu.stops.values()) stop();
	menus.delete(nav);
}

/** Opens or closes the folded list from the page's code. */
export function setListOpen(nav: HTMLElement, open: boolean): void {
	// A press on the Menu button changes the model and then toggles the popover, so this waits for the
	// browser's turn.
	setTimeout(() => {
		const list = listOf(nav);
		if (!menus.has(nav) || isShowing(list) === open) return;
		if (!open) list.hidePopover();
		else if (isFolded(nav)) list.showPopover();
	});
}

/** The browser, or this, is about to show or hide the list or a panel. */
function onToggle(nav: HTMLElement, menu: Menu, event: ToggleEvent): void {
	const element = event.target as HTMLElement;
	const isList = element === listOf(nav);
	if (!isList && !panelsOf(nav).includes(element)) return;
	const open = event.newState === "open";
	if (!isList) expand(element, open);
	if (!open) {
		release(menu, element);
		// The sections close with the list, so it opens again as it was at first.
		if (isList) for (const panel of panelsOf(nav)) close(panel);
		return;
	}
	// The browser shows it after this event.
	requestAnimationFrame(() => {
		if (!isShowing(element) || menu.controller.signal.aborted) return;
		if (isList) place(menu, element, toggleOf(nav));
		else if (!isFolded(nav)) place(menu, element, triggerOf(element));
	});
}

function onClick(nav: HTMLElement, event: MouseEvent): void {
	const target = event.target as Element;
	const button = target.closest<HTMLElement>('[data-slot="trigger"], [popovertarget]');
	if (button) {
		// Safari focuses no button on a click. With focus here, `Escape` and `Tab` start from the right
		// place there too.
		button.focus({ preventScroll: true });
		const panel = panelsOf(nav).find((one) => triggerOf(one) === button);
		if (panel && isFolded(nav)) openInPlace(panel, event);
		return;
	}
	// A router shows the next page with no load, so nothing else would close what's open. With a key
	// held down the link opens somewhere else, and people are still here.
	const elsewhere = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
	if (target.closest("a[href]") && !elsewhere) closeAll(nav);
}

/** Over the folded list, a popover would cover the other sections, so its press never reaches the browser. */
function openInPlace(panel: HTMLElement, event: MouseEvent): void {
	event.preventDefault();
	if (isExpanded(panel)) {
		close(panel);
		return;
	}
	expand(panel, true);
	// With no stylesheet to show it in place, the browser's own popover does.
	if (getComputedStyle(panel).display === "none") panel.showPopover();
}

/** `Escape` closes one level at a time. */
function onKeydown(nav: HTMLElement, event: KeyboardEvent): void {
	if (event.key !== "Escape" || event.defaultPrevented) return;
	const list = listOf(nav);
	const folded = isFolded(nav);
	const panel = panelsOf(nav).find(
		(one) => isExpanded(one) && (!folded || inSection(one, event.target)),
	);
	if (panel) {
		close(panel);
		triggerOf(panel).focus();
	} else if (isShowing(list)) {
		list.hidePopover();
		toggleOf(nav).querySelector<HTMLElement>("button, [popovertarget]")?.focus();
	} else {
		return;
	}
	// Otherwise the browser, or a Dialog around it, would close something else on the same press.
	event.preventDefault();
	event.stopPropagation();
}

/**
 * On a wide screen an open section hangs over what's below it, which is the next row of buttons when
 * the row wraps, so it closes as soon as focus is anywhere else. Sections in the folded list cover
 * nothing, and close with it.
 */
function onFocusin(nav: HTMLElement, { target }: FocusEvent): void {
	if (!nav.contains(target as Node)) {
		closeAll(nav);
	} else if (!isFolded(nav)) {
		for (const panel of panelsOf(nav)) if (!inSection(panel, target)) close(panel);
	}
}

/** Once the list folds or unfolds, nothing that's open belongs to the new layout. */
function onLayout(nav: HTMLElement, menu: Menu): void {
	const folded = isFolded(nav);
	if (folded === menu.folded) return;
	menu.folded = folded;
	closeAll(nav);
}

function close(panel: HTMLElement): void {
	if (isShowing(panel)) panel.hidePopover();
	if (isExpanded(panel)) expand(panel, false);
}

/**
 * The list goes first, while the link people followed is still showing, so the browser gives focus back
 * to the button that opened it.
 */
function closeAll(nav: HTMLElement): void {
	const list = listOf(nav);
	if (isShowing(list)) list.hidePopover();
	for (const panel of panelsOf(nav)) close(panel);
}

function place(menu: Menu, element: HTMLElement, button: HTMLElement): void {
	release(menu, element);
	// One that left the page while it was open had no event to say so.
	for (const placed of menu.stops.keys()) if (!placed.isConnected) release(menu, placed);
	// Its margin is the gap, which `startPosition` clears.
	const offset = Number.parseFloat(getComputedStyle(element).marginTop) || 0;
	// With a side, its CSS no longer places it, which would add to what this sets.
	element.setAttribute("data-side", "bottom");
	menu.stops.set(
		element,
		startPosition(button, element, {
			placement: "bottom",
			align: "start",
			offset,
			padding: EDGE,
			fitHeight: true,
		}),
	);
}

/** Forgets where it was, since a closed list is back in the page, where nothing may place it. */
function release(menu: Menu, element: HTMLElement): void {
	menu.stops.get(element)?.();
	if (!menu.stops.delete(element)) return;
	element.removeAttribute("data-side");
	element.removeAttribute("style");
}
