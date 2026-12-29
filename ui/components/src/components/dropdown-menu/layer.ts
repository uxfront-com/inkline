// What the browser leaves out of a menu in a `popover="auto"` element, with no framework in it. The
// browser opens the menu from a `popovertarget` button, keeps it in the top layer and closes it on
// `Escape` and on a press outside. This places it, opens it from its trigger with the arrow keys, keeps
// `aria-expanded` on that trigger, and works out why it closed. `list/menu.ts`, which the Context Menu
// shares, moves focus between its items and closes it as one runs. `IDropdownMenuBase` hands it the
// menu's element. Everything else is read from the elements' attributes as it's needed.
import { physicalSide, startPosition } from "../../floating/position";
import type { Placement } from "../../floating/position";
import {
	activeElement,
	connectItems,
	focusFirst,
	isMenuOpen,
	itemProblems,
	onKeydown,
} from "../../options/menu";
import type { ItemsMenu } from "../../options/menu";
import { createTypeahead } from "../../options/typeahead";
import type { DropdownMenuCloseReason } from "./types.ts";

/** The gap to the trigger when the menu's CSS sets no margin. */
const DEFAULT_GAP = 4;
/** The space it keeps from the screen's edge. */
const EDGE = 16;

/**
 * The event a radio item sends its group as it's checked, with the item's value as its `detail`. It
 * bubbles, so the group hears it on its own element, since a context can't carry a function.
 */
export const RADIO_CHECK_EVENT = "dropdown-menu-radio-check";

interface Menu extends ItemsMenu {
	/** The button that opened it, which it's placed beside and gives focus back to. */
	trigger?: HTMLElement;
	/** The gap to its trigger, in pixels. */
	gap: number;
	/** The frame it's placed in. */
	frame?: number;
	stopPosition?: () => void;
	/** Takes off the listeners it has while it's open. */
	release?: AbortController;
	/** Why it's closing, when it closes itself. `null` is your code, which fires no `close`. */
	closing?: DropdownMenuCloseReason | null;
	/** What people just did, until the next task, in case the browser closes it for that. */
	noted?: DropdownMenuCloseReason;
	/** Why it closed last. */
	reason: DropdownMenuCloseReason | null;
	/** Whether focus was inside as it closed. */
	returnFocus: boolean;
	/** Takes the listeners off the menu and its page. */
	controller: AbortController;
}

const menus = new Map<HTMLElement, Menu>();

/** Starts following the menu, or brings it up to date once its `placement` changed. */
export function connectMenu(element: HTMLElement): void {
	const connected = menus.get(element);
	if (connected) {
		if (connected.stopPosition) place(connected);
		return;
	}
	const controller = new AbortController();
	const menu: Menu = {
		element,
		gap: DEFAULT_GAP,
		reason: null,
		returnFocus: false,
		typeahead: createTypeahead(),
		controller,
		dismiss: (reason) => dismiss(menu, reason),
	};
	menus.set(element, menu);
	const { signal } = controller;
	element.addEventListener(
		"beforetoggle",
		(event) => (event.newState === "open" ? opening(menu, event) : closing(menu)),
		{ signal },
	);
	element.addEventListener(
		"toggle",
		(event) => (event.newState === "open" ? opened(menu) : closed(menu)),
		{ signal },
	);
	connectItems(menu, signal);
	// Heard once for the whole page, so a trigger added later opens it with the arrow keys too.
	element
		.getRootNode()
		.addEventListener("keydown", (event) => onPageKeydown(menu, event as KeyboardEvent), {
			signal,
		});

	const triggers = triggersOf(element);
	for (const trigger of triggers) expand(trigger, false);
	// The trigger names the menu. One with no id takes the one the menu's markup already names.
	const first = triggers[0];
	if (first) {
		if (!first.id) first.id = `${element.id}-trigger`;
		element.setAttribute("aria-labelledby", first.id);
	}
	// Its trigger can open it before this runs, since that takes no script.
	if (isMenuOpen(element)) {
		menu.trigger = first;
		menu.focusPending = true;
		if (menu.trigger) expand(menu.trigger, true);
		opened(menu);
	}
}

/** Closes the menu and lets go of everything it holds. */
export function disconnectMenu(element: HTMLElement): void {
	const menu = menus.get(element);
	if (!menu) return;
	const wasOpen = menu.release !== undefined;
	setMenuOpen(element, false);
	stop(menu);
	menu.typeahead.reset();
	menu.controller.abort();
	menus.delete(element);
	if (!wasOpen) return;
	if (menu.trigger) expand(menu.trigger, false);
	// The browser closes a popover that leaves the page, with no event, and drops the focus it held.
	const active = activeElement(element);
	if (!active || active === element.ownerDocument.body) menu.trigger?.focus();
}

/** Opens or closes the menu from your code, which is never a reason to fire `close`. */
export function setMenuOpen(element: HTMLElement, open: boolean): void {
	if (open === isMenuOpen(element)) return;
	if (open) element.showPopover();
	else dismiss(menus.get(element), null);
}

/** Why the menu closed last, or `null` when your code closed it. */
export function menuCloseReason(element: HTMLElement): DropdownMenuCloseReason | null {
	return menus.get(element)?.reason ?? null;
}

/** What's wrong with the menu, for a warning in development. */
export function menuProblems(element: HTMLElement): Array<string> {
	const problems: Array<string> = [];
	const trigger = triggersOf(element)[0];
	if (!trigger) {
		problems.push(
			`has no trigger: give a button popovertarget="${element.id}", and render the menu right after it.`,
		);
	} else if (
		!trigger.textContent?.trim() &&
		!trigger.getAttribute("aria-label") &&
		!trigger.getAttribute("aria-labelledby")
	) {
		problems.push(
			"has a trigger with no name: give it text, or a label for one that shows only an icon.",
		);
	}
	problems.push(...itemProblems(element));
	return problems;
}

/**
 * The buttons that open the menu. It reads the property, since an Angular host that keeps the
 * `popovertarget` attribute has none.
 */
function triggersOf(element: HTMLElement): Array<HTMLElement> {
	const root = element.getRootNode() as Document | ShadowRoot;
	return Array.from(root.querySelectorAll<HTMLButtonElement>("[popovertarget]")).filter((button) =>
		isTrigger(element, button),
	);
}

function isTrigger(element: HTMLElement, button: HTMLButtonElement): boolean {
	return button.popoverTargetElement === element && !element.contains(button);
}

/** The trigger of the menu that `target` is in, if it's in one. */
function triggerOf(element: HTMLElement, target: EventTarget | null): HTMLElement | undefined {
	const button = (target as Element | null)?.closest?.<HTMLButtonElement>("button[popovertarget]");
	return button && isTrigger(element, button) ? button : undefined;
}

/**
 * The browser gives a `popovertarget` button its expanded state, but only in the accessibility tree.
 * The Button's expanded style, the Tooltip on it and agents read the attribute.
 */
function expand(trigger: HTMLElement, open: boolean): void {
	trigger.setAttribute("aria-expanded", String(open));
}

function opening(menu: Menu, event: ToggleEvent): void {
	const { element } = menu;
	// TypeScript doesn't know `source`, the button that opened it, and Safari has none yet.
	const { source } = event as ToggleEvent & { source?: HTMLElement | null };
	menu.trigger = source ?? triggersOf(element)[0];
	menu.focusPending = true;
	// Read while it's closed: once a popover is open, `auto` computes to the margin the browser uses.
	// It's read without the margin `startPosition` cleared the last time.
	element.style.margin = "";
	const style = getComputedStyle(element);
	const margin = Math.max(Number.parseFloat(style.marginTop), Number.parseFloat(style.marginLeft));
	menu.gap = Number.isNaN(margin) ? DEFAULT_GAP : margin;
	// Now, and not at `toggle`, which can come after people's next key: expanded hides a Tooltip on
	// the trigger, which would otherwise take that key's `Escape`.
	if (menu.trigger) expand(menu.trigger, true);
	listen(menu);
	// The browser shows it after this event, and `toggle` can come after it has painted.
	menu.frame = requestAnimationFrame(() => {
		if (isMenuOpen(element) && !menu.stopPosition) place(menu);
	});
}

function opened(menu: Menu): void {
	if (!menu.release) listen(menu);
	if (!menu.stopPosition) place(menu);
	if (menu.focusPending) focusFirst(menu);
}

function closing(menu: Menu): void {
	const { element, trigger } = menu;
	menu.returnFocus = element.contains(activeElement(element));
	menu.reason = menu.closing === undefined ? (menu.noted ?? "closed") : menu.closing;
	menu.closing = undefined;
	menu.focusPending = false;
	menu.typeahead.reset();
	stop(menu);
	if (trigger) expand(trigger, false);
}

function closed(menu: Menu): void {
	const { element, returnFocus } = menu;
	menu.returnFocus = false;
	// The browser gives focus back to what had it before, which isn't the trigger in Safari, where a
	// click focuses no button. It stays where it is once it has moved somewhere else.
	const active = activeElement(element);
	const nowhere = !active || active === element.ownerDocument.body || element.contains(active);
	if (returnFocus && nowhere) menu.trigger?.focus();
}

/**
 * Places the menu beside its trigger, lined up with the trigger's start edge. With no trigger, it
 * stays where its CSS puts it.
 */
function place(menu: Menu): void {
	const { element, trigger, gap } = menu;
	menu.stopPosition?.();
	if (!trigger) return;
	const placement = (element.getAttribute("data-placement") ?? "bottom") as Placement;
	// With a side, its CSS no longer places it, which would squeeze it into the room on that side
	// while it's measured.
	element.setAttribute("data-side", physicalSide(placement, getComputedStyle(trigger).direction));
	menu.stopPosition = startPosition(trigger, element, {
		placement,
		offset: gap,
		padding: EDGE,
		fitHeight: true,
		align: "start",
	});
}

/** Lets go of what it holds only while it's open. */
function stop(menu: Menu): void {
	if (menu.frame !== undefined) cancelAnimationFrame(menu.frame);
	menu.frame = undefined;
	menu.stopPosition?.();
	menu.stopPosition = undefined;
	menu.release?.abort();
	menu.release = undefined;
}

/** Closes it. With a reason, people closed it, and focus goes back to the trigger first. */
function dismiss(menu: Menu | undefined, reason: DropdownMenuCloseReason | null): void {
	if (!menu || !isMenuOpen(menu.element)) return;
	menu.closing = reason;
	if (reason) menu.trigger?.focus();
	menu.element.hidePopover();
}

function note(menu: Menu, reason: DropdownMenuCloseReason): void {
	menu.noted = reason;
	setTimeout(() => (menu.noted = undefined));
}

/** Listens, while it's open, to its trigger and to what closes it elsewhere on the page. */
function listen(menu: Menu): void {
	menu.release?.abort();
	const release = new AbortController();
	menu.release = release;
	const { element, trigger } = menu;
	const { signal } = release;
	const capture = { signal, capture: true };
	const document = element.ownerDocument;

	// The browser closes it on a press outside it and its triggers.
	document.addEventListener(
		"pointerup",
		({ target }) => {
			if (!element.contains(target as Node) && !triggerOf(element, target)) note(menu, "outside");
		},
		capture,
	);
	document.addEventListener(
		"click",
		({ target }) => {
			if (triggerOf(element, target)) note(menu, "trigger");
		},
		capture,
	);
	// On the window, after everything else, so it only hears an `Escape` that nothing else took.
	window.addEventListener(
		"keydown",
		(event) => {
			if (event.key === "Escape" && !event.defaultPrevented) note(menu, "escape");
		},
		{ signal },
	);
	// Keys on the trigger while it's open, before focus has moved in, or after it went back.
	trigger?.addEventListener("keydown", (event) => onKeydown(menu, event), { signal });

	// A dialog closes on `Escape` from the window, after the menu has heard it. One that closes takes
	// the menu with it.
	element.parentElement
		?.closest("dialog")
		?.addEventListener("close", () => dismiss(menu, "closed"), { signal });
}

/** The arrow keys on a closed trigger, and a held key on it after an item ran. */
function onPageKeydown(menu: Menu, event: KeyboardEvent): void {
	const trigger = triggerOf(menu.element, event.target);
	if (!trigger || event.defaultPrevented) return;
	// A held `Enter` or `Space` ran an item, which gave focus back to the trigger. The key goes on
	// repeating there, and would open the menu again.
	if (event.repeat && (event.key === "Enter" || event.key === " ")) {
		event.preventDefault();
		return;
	}
	if (isMenuOpen(menu.element) || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
	event.preventDefault();
	menu.startAtLast = event.key === "ArrowUp";
	// `source` is the trigger, as for a click.
	menu.element.showPopover({ source: trigger });
}
