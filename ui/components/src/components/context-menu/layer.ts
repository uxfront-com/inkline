// What opens a Context Menu, places it and closes it, with no framework in it. Nothing in the browser
// does any of that for a menu with no button, so this listens to the page: a right-click, a long press,
// `Shift+F10` and the Menu key, on the things in the menu's area. `list/menu.ts`, which the Dropdown
// Menu shares, moves focus between its items and closes it as one runs. `IContextMenuBase` hands it the
// menu's element and the area's `id`. Everything else is read from the page as it's needed, so things
// and areas added later work too.
import { startPosition } from "../../floating/position";
import type { PointReference } from "../../floating/position";
import {
	activeElement,
	closeOtherMenus,
	connectItems,
	focusFirst,
	isMenuOpen,
	itemOf,
	itemProblems,
} from "../../options/menu";
import type { ItemsMenu } from "../../options/menu";
import { createTypeahead } from "../../options/typeahead";
import type { ContextMenuCloseReason } from "./types.ts";

/**
 * The event the menu's element gets as it's about to open for a thing, with the thing's value as its
 * `detail`, since a component can't hand its own functions over.
 */
export const OPEN_EVENT = "context-menu-open";

/** What marks a thing on the page, with its value. */
const VALUE = "data-context-value";
/** What marks the thing the menu is open for. */
const OPEN = "data-context-open";

/** How long a finger or a pen is held to open it, in milliseconds. */
const HOLD = 500;
/** How far it can move in the meantime, in pixels, before it's a scroll. */
const SLOP = 10;
/** How long after a press ends its click, or Windows' `contextmenu`, can still come, in milliseconds. */
const LIFT = 300;
/** The gap to the thing when a key opens it, in pixels. A pointer's point takes none. */
const GAP = 4;
/** The space it keeps from the screen's edge, in pixels. */
const EDGE = 8;

const MODIFIERS = new Set(["Shift", "Control", "Alt", "Meta"]);

/** Where people type, paste and fix spelling, which needs the browser's own menu. */
const FIELDS =
	'input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="image"], [type="file"]), textarea, select, [contenteditable]:not([contenteditable="false"])';
const FOCUSABLE =
	"a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]";

/** What the browser asks to close first, on Android's Back. TypeScript doesn't know it yet. */
interface CloseWatcher extends EventTarget {
	destroy: () => void;
}

interface Point {
	x: number;
	y: number;
}

/**
 * The press under way, or one that just ended. A `contextmenu` with neither comes from a key or a
 * screen reader.
 */
interface Press extends Point {
	touch: boolean;
	/** It started outside the menu. */
	outside: boolean;
	/** It started on text people had already selected. */
	selection: boolean;
	/** It opened the menu, so lifting it does nothing. */
	opened: boolean;
}

interface Menu extends ItemsMenu {
	/** The `id` of the element that holds its things. */
	area: string;
	/** The thing it's open for. */
	thing?: Element;
	press?: Press;
	/** Runs out when a held finger has been still for long enough. */
	holding?: ReturnType<typeof setTimeout>;
	/** Runs out when nothing more can come of a press that ended. */
	lifting?: ReturnType<typeof setTimeout>;
	/** Whether people have yet to press a key or point at an item since it opened. */
	settling: boolean;
	stopPosition?: () => void;
	/** Lets go of what it holds only while it's open. */
	release?: AbortController;
	/** Why it's closing, when it closes itself. `null` is its component going away. */
	closing?: ContextMenuCloseReason | null;
	/** Why it closed last. */
	reason: ContextMenuCloseReason | null;
	/** Takes the listeners off the menu and its page. */
	controller: AbortController;
}

const menus = new Map<HTMLElement, Menu>();

/** Starts listening for the things in `area`, or moves on to another area. */
export function connectContextMenu(element: HTMLElement, area: string): void {
	const connected = menus.get(element);
	if (connected) {
		connected.area = area;
		return;
	}
	const controller = new AbortController();
	const menu: Menu = {
		element,
		area,
		settling: false,
		reason: null,
		typeahead: createTypeahead(),
		controller,
		dismiss: (reason) => dismiss(menu, reason),
	};
	menus.set(element, menu);
	const { signal } = controller;
	const capture = { signal, capture: true };
	connectItems(menu, signal);
	element.addEventListener(
		"beforetoggle",
		(event) => (event.newState === "open" ? listen(menu) : closing(menu)),
		{ signal },
	);
	// With a mouse, a tap or a screen reader's click, before the item it's on does anything.
	for (const type of ["pointerdown", "pointermove", "click"]) {
		element.addEventListener(
			type,
			(event) => {
				if (itemOf(element, event.target)) menu.settling = false;
			},
			capture,
		);
	}

	const page = element.ownerDocument;
	page.addEventListener("pointerdown", (event) => onPointerdown(menu, event), capture);
	page.addEventListener(
		"pointermove",
		({ clientX, clientY }) => {
			const { press } = menu;
			if (press && Math.hypot(clientX - press.x, clientY - press.y) > SLOP) {
				clearTimeout(menu.holding);
			}
		},
		{ ...capture, passive: true },
	);
	page.addEventListener("pointerup", (event) => onPointerup(menu, event), capture);
	page.addEventListener(
		"pointercancel",
		() => {
			clearTimeout(menu.holding);
			forgetPressSoon(menu);
		},
		capture,
	);
	// The mouse events and the click that a press ends with belong to it once it has opened the menu.
	// They'd move focus out, follow the link under the finger or run the item under it. On the window,
	// since Qwik runs an element's handlers from the document, before a listener added there later.
	for (const type of ["mousedown", "click"]) {
		page.defaultView?.addEventListener(
			type,
			(event) => {
				if (!menu.press?.opened) return;
				event.preventDefault();
				event.stopPropagation();
			},
			capture,
		);
	}
	// A key ends the press before the menu's items hear it, so the click that `Enter` runs an item with
	// isn't taken for the one the press ends with.
	page.addEventListener(
		"keydown",
		({ key }) => {
			// Windows repeats a held Shift, which is part of a right-click rather than a key press.
			if (!MODIFIERS.has(key)) menu.press = undefined;
		},
		capture,
	);
	page.addEventListener("contextmenu", (event) => onContextmenu(menu, event), { signal });
	page.addEventListener("keydown", (event) => onPageKeydown(menu, event), { signal });
}

/** Closes the menu and lets go of everything it holds. */
export function disconnectContextMenu(element: HTMLElement): void {
	const menu = menus.get(element);
	if (!menu) return;
	const wasOpen = menu.release !== undefined;
	dismiss(menu, null);
	stop(menu);
	clearTimeout(menu.holding);
	clearTimeout(menu.lifting);
	menu.controller.abort();
	menus.delete(element);
	if (!wasOpen) return;
	// The browser closes a popover that leaves the page, with no event, and drops the focus it held.
	const active = element.ownerDocument.activeElement;
	if (!active || active === element.ownerDocument.body) menu.trigger?.focus();
}

/** Why the menu closed last, or `null` when its component went away. */
export function contextMenuCloseReason(element: HTMLElement): ContextMenuCloseReason | null {
	return menus.get(element)?.reason ?? null;
}

/** What's wrong with the menu, for a warning in development. */
export function contextMenuProblems(element: HTMLElement): Array<string> {
	const menu = menus.get(element);
	const problems = itemProblems(element);
	if (menu && !areaOf(menu)) {
		problems.unshift(`has no area: no element has the id "${menu.area}".`);
	}
	return problems;
}

/** What the event happened on, inside a shadow root too. */
function targetOf(event: Event): Element {
	return event.composedPath()[0] as Element;
}

function areaOf({ element, area }: Menu): HTMLElement | null {
	return (element.getRootNode() as Document | ShadowRoot).getElementById(area);
}

/** The menu whose area is the closest one around `target`, since areas can nest. */
function menuFor(target: Element): Menu | undefined {
	for (let at: Element | null = target; at; at = at.parentElement) {
		for (const menu of menus.values()) {
			if (at.id && at.id === menu.area) return menu;
		}
	}
	return undefined;
}

/** The thing in this menu's area that `target` belongs to. */
function thingFor(menu: Menu, target: Element): Element | null {
	if (menuFor(target) !== menu) return null;
	const thing = target.closest(`[${VALUE}]`);
	if (!thing || !areaOf(menu)?.contains(thing)) return null;
	// A layer of the thing's own, like its open "More actions" menu, isn't part of it.
	const layer = target.closest("[popover], dialog");
	return layer && layer !== thing && thing.contains(layer) ? null : thing;
}

/** Whether people have selected text in `target`. */
function isSelected(target: Element): boolean {
	const selection = target.ownerDocument.getSelection();
	return !!selection && !selection.isCollapsed && selection.getRangeAt(0).intersectsNode(target);
}

/** Whether people need the browser's own menu here. */
function keepsNative({ press }: Menu, target: Element): boolean {
	return !!target.closest(FIELDS) || !!press?.selection;
}

/**
 * What focus goes back to: the thing, or something in it, whenever any of it can take focus, so
 * people's next key acts on the thing they were on. What's under the pointer comes first, since Safari
 * doesn't focus a button people press. A thing with nothing to focus is the only one that gives focus
 * back to what had it before, wherever that is.
 */
function returnTarget(menu: Menu, target: Element, thing: Element): HTMLElement | undefined {
	const { element } = menu;
	const active = activeElement(element);
	const before = element.contains(active) ? menu.trigger : active;
	const focused = before === element.ownerDocument.body ? undefined : (before ?? undefined);
	const pressed = target.closest<HTMLElement>(FOCUSABLE);
	if (pressed && thing.contains(pressed)) return pressed;
	if (focused && thing.contains(focused)) return focused;
	return (
		Array.from(thing.querySelectorAll<HTMLElement>(FOCUSABLE)).find(
			(control) =>
				control.checkVisibility({ visibilityProperty: true }) && !element.contains(control),
		) ?? focused
	);
}

/** Opens the menu for `thing`, at `point` or else under `target`. Open already, it moves there. */
function openFor(menu: Menu, thing: Element, target: Element, point?: Point): void {
	const { element } = menu;
	// First, so a menu that gives focus back does it before this one looks at what has focus.
	closeOtherMenus(element);
	menu.trigger = returnTarget(menu, target, thing);
	menu.thing?.removeAttribute(OPEN);
	menu.thing = thing;
	thing.setAttribute(OPEN, "");
	menu.typeahead.reset();
	menu.settling = true;
	element.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: thing.getAttribute(VALUE) ?? "" }));
	if (!isMenuOpen(element)) element.showPopover();
	place(menu, point ? pointOn(thing, point) : boxOf(target), point ? 0 : GAP);
	focusFirst(menu);
}

/** Puts it at the reference, growing down and towards the end of the line, and back on screen. */
function place(menu: Menu, reference: PointReference, offset: number): void {
	const { element } = menu;
	menu.stopPosition?.();
	menu.stopPosition = startPosition(reference, element, {
		placement: "bottom",
		align: "start",
		offset,
		padding: EDGE,
		cover: true,
	});
}

/** The element's own box, which stays where it last was once the element leaves the page. */
function boxOf(contextElement: Element): PointReference {
	let box = contextElement.getBoundingClientRect();
	return {
		contextElement,
		getBoundingClientRect: () => {
			if (contextElement.isConnected) box = contextElement.getBoundingClientRect();
			return box;
		},
	};
}

/** A point on the thing, which moves with it as the page scrolls. */
function pointOn(contextElement: Element, { x, y }: Point): PointReference {
	const box = boxOf(contextElement);
	const start = box.getBoundingClientRect();
	return {
		contextElement,
		getBoundingClientRect: () => {
			const { left, top } = box.getBoundingClientRect();
			return new DOMRect(left + x - start.left, top + y - start.top, 0, 0);
		},
	};
}

/**
 * Closes it. Focus goes back first, then the menu hides, so whatever an item does next, like opening
 * a Dialog, starts from the thing. It's also since the browser can't show a Tooltip on the thing's
 * button while it hides the menu. After a press outside, focus stays where people pressed.
 */
function dismiss(menu: Menu, reason: ContextMenuCloseReason | null): void {
	if (!isMenuOpen(menu.element)) return;
	menu.closing = reason;
	const { element } = menu;
	const returns = reason !== null && reason !== "outside";
	if (returns || element.contains(activeElement(element))) menu.trigger?.focus();
	element.hidePopover();
}

function closing(menu: Menu): void {
	const { element } = menu;
	menu.reason = menu.closing === undefined ? "closed" : menu.closing;
	menu.closing = undefined;
	// Hidden with focus still in it, by your code or by a layer around it, focus would fall to the top
	// of the page.
	if (element.contains(activeElement(element))) menu.trigger?.focus();
	stop(menu);
}

/** Lets go of what it holds only while it's open. */
function stop(menu: Menu): void {
	menu.stopPosition?.();
	menu.stopPosition = undefined;
	menu.release?.abort();
	menu.release = undefined;
	menu.thing?.removeAttribute(OPEN);
	menu.thing = undefined;
	menu.typeahead.reset();
}

/** Listens, while it's open, to what closes it and to its items changing. */
function listen(menu: Menu): void {
	menu.release?.abort();
	const release = new AbortController();
	menu.release = release;
	const { element } = menu;
	const { signal } = release;
	const capture = { signal, capture: true };
	const page = element.ownerDocument;

	// `Escape` closes it wherever focus is, before a Dialog around it hears the key.
	page.defaultView?.addEventListener(
		"keydown",
		(event) => {
			if (event.key !== "Escape" || element.contains(targetOf(event))) return;
			event.preventDefault();
			event.stopPropagation();
			dismiss(menu, "escape");
		},
		capture,
	);
	// The browser doesn't close it for another menu that your code opens.
	page.addEventListener(
		"beforetoggle",
		(event) => {
			const other = targetOf(event);
			if (other !== element && event.newState === "open" && other.getAttribute("role") === "menu") {
				dismiss(menu, "outside");
			}
		},
		capture,
	);
	element.parentElement
		?.closest("dialog")
		?.addEventListener("close", () => dismiss(menu, "closed"), { signal });

	// What makes Back close it on Android, since a `manual` popover gets no close request of its own.
	// Safari and older browsers have no `CloseWatcher`.
	const { CloseWatcher } = globalThis as { CloseWatcher?: new () => CloseWatcher };
	if (CloseWatcher) {
		const watcher = new CloseWatcher();
		watcher.addEventListener("close", () => dismiss(menu, "closed"), { signal });
		signal.addEventListener("abort", () => watcher.destroy());
	}

	// `open` lets a page change the items, and frameworks draw them in their own time. So focus stays
	// on the first item, whichever that is by now, until people press a key or point at one. After
	// that, it only moves when the item that had it goes away.
	const observer = new MutationObserver(() => {
		if (menu.settling || !element.contains(activeElement(element))) focusFirst(menu);
	});
	observer.observe(element, { childList: true, characterData: true, subtree: true });
	signal.addEventListener("abort", () => observer.disconnect());
}

function onPointerdown(menu: Menu, event: PointerEvent): void {
	clearTimeout(menu.holding);
	// A second finger is a pinch, not a long press.
	if (!event.isPrimary) return;
	clearTimeout(menu.lifting);
	const target = targetOf(event);
	const press: Press = {
		touch: event.pointerType !== "mouse",
		x: event.clientX,
		y: event.clientY,
		outside: !menu.element.contains(target),
		// Read now, since a right-click selects the word under it in Safari.
		selection: isSelected(target),
		opened: false,
	};
	menu.press = press;
	// Safari on iOS never fires `contextmenu`, so the menu times a long press itself.
	if (!press.touch || keepsNative(menu, target)) return;
	menu.holding = setTimeout(() => {
		// Looked up now, since the page can change under a held finger.
		const thing = thingFor(menu, target);
		if (!thing) return;
		press.opened = true;
		openFor(menu, thing, target, press);
	}, HOLD);
}

function onPointerup(menu: Menu, event: PointerEvent): void {
	clearTimeout(menu.holding);
	const { press } = menu;
	if (!press || !event.isPrimary) return;
	// A right-click is `contextmenu`'s to handle, except with Shift, when Firefox doesn't fire it.
	const rightClick = event.button === 2 && !event.shiftKey;
	if (press.outside && !press.opened && !rightClick && !menu.element.contains(targetOf(event))) {
		dismiss(menu, "outside");
	}
	if (press.opened || press.touch || event.button === 2) forgetPressSoon(menu);
	// A plain click, which no `contextmenu` follows.
	else menu.press = undefined;
}

function forgetPressSoon(menu: Menu): void {
	clearTimeout(menu.lifting);
	menu.lifting = setTimeout(() => (menu.press = undefined), LIFT);
}

function onContextmenu(menu: Menu, event: MouseEvent): void {
	const target = targetOf(event);
	if (menu.element.contains(target)) {
		event.preventDefault();
		return;
	}
	clearTimeout(menu.holding);
	const { press } = menu;
	const native = event.defaultPrevented || keepsNative(menu, target) || (press && event.shiftKey);
	const thing = native ? null : thingFor(menu, target);
	if (!thing) {
		// The browser's own menu can keep the end of this press to itself.
		menu.press = undefined;
		dismiss(menu, "outside");
		return;
	}
	event.preventDefault();
	// The word Safari just selected. Left there, the next right-click would be on selected text.
	if (press && isSelected(target)) target.ownerDocument.getSelection()?.removeAllRanges();
	if (!press) {
		openFor(menu, thing, target);
	} else if (!press.opened) {
		press.opened = true;
		openFor(menu, thing, target, { x: event.clientX, y: event.clientY });
	}
}

/**
 * The keys that ask for a menu, since no browser on a Mac fires `contextmenu` for `Shift+F10`. Where
 * one does, it comes with focus already in the menu, which leaves it alone.
 */
function onPageKeydown(menu: Menu, event: KeyboardEvent): void {
	const { key } = event;
	if (MODIFIERS.has(key)) return;
	menu.settling = false;
	const asks = event.shiftKey ? key === "F10" : key === "ContextMenu";
	if (!asks || event.ctrlKey || event.altKey || event.metaKey) return;
	const target = targetOf(event);
	const native = event.defaultPrevented || keepsNative(menu, target);
	const thing = native ? null : thingFor(menu, target);
	if (!thing) return;
	event.preventDefault();
	openFor(menu, thing, target);
}
