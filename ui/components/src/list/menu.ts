// What the Dropdown Menu and the Context Menu share, with no framework in it: the items of a menu, the
// keys that move between them and run them, the hover that focuses them, and closing the menu as one
// runs. Each menu has its own ways to open, a place of its own and its own reasons to close, so those
// stay in its `layer.ts`.
import type { Typeahead } from "./typeahead";

/** The reasons a menu's items, or another menu that opens, close it. */
export type ItemsCloseReason = "escape" | "outside" | "select" | "tab";

/** What a menu hands over for its items to work. */
export interface ItemsMenu {
	element: HTMLElement;
	/** What focus goes back to: the button that opened the menu, or the thing it's for. */
	trigger?: HTMLElement;
	/** Whether focus is still to move in, and whether it goes to the last item, after `ArrowUp`. */
	focusPending?: boolean;
	startAtLast?: boolean;
	typeahead: Typeahead;
	/** Closes the menu for that reason, and gives focus back as the reason asks. */
	dismiss: (reason: ItemsCloseReason) => void;
}

/** Its items, in the order people move through them. Separators and group labels aren't items. */
const ITEMS = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';
/** The items that change and leave the menu open, unless people press `Enter`. */
const CHECKABLE = '[role="menuitemcheckbox"], [role="menuitemradio"]';

/** Every connected menu, by its element. */
const connected = new Map<HTMLElement, ItemsMenu>();

/** Makes the menu's items work, until `signal` aborts. */
export function connectItems(menu: ItemsMenu, signal: AbortSignal): void {
	const { element } = menu;
	connected.set(element, menu);
	signal.addEventListener("abort", () => connected.delete(element));
	element.addEventListener("keydown", (event) => onKeydown(menu, event), { signal });
	// A press on its padding, a separator or a group label keeps focus on the item that has it, so
	// the keys keep working.
	element.addEventListener(
		"mousedown",
		(event) => {
			if (!itemOf(element, event.target)) {
				event.preventDefault();
			}
		},
		{ signal },
	);
	// A mouse moving over an item focuses it, as in a native menu. Touch and a pen don't, since their
	// pointer only passes over on its way to a tap.
	element.addEventListener(
		"pointermove",
		(event) => {
			const item = itemOf(element, event.target);
			if (event.pointerType === "mouse" && item && activeElement(element) !== item) {
				item.focus();
			}
		},
		{ signal },
	);
}

/**
 * Closes the menu an item is in, as the item runs: focus goes to the trigger first, then the menu
 * hides, so whatever the item does next, like opening a Dialog, starts from the trigger.
 */
export function closeFromItem(item: HTMLElement): void {
	const element = item.closest<HTMLElement>('[role="menu"]');
	if (element) {
		connected.get(element)?.dismiss("select");
	}
}

/** Closes every open menu but this one, as a press outside it would. */
export function closeOtherMenus(element: HTMLElement): void {
	for (const [other, menu] of connected) {
		if (other !== element && isMenuOpen(other)) {
			menu.dismiss("outside");
		}
	}
}

/** Whether the menu is showing, which a `toggle` event says only a task later. */
export function isMenuOpen(element: HTMLElement): boolean {
	return element.matches(":popover-open");
}

/** What's focused in the element's document, or in its shadow root. */
export function activeElement(element: HTMLElement): HTMLElement | null {
	const root = element.getRootNode();
	return "activeElement" in root
		? ((root as Document | ShadowRoot).activeElement as HTMLElement | null)
		: (element.ownerDocument.activeElement as HTMLElement | null);
}

/** The item of the menu that `target` is in, if it's in one. */
export function itemOf(element: HTMLElement, target: EventTarget | null): HTMLElement | null {
	const item = (target as Element | null)?.closest?.<HTMLElement>(ITEMS) ?? null;
	return item && element.contains(item) ? item : null;
}

/** What's wrong with the menu's items, for a warning in development. */
export function itemProblems(element: HTMLElement): Array<string> {
	return items(element)
		.filter((item) => !label(item))
		.map(() => "has an item with no text: every item needs a visible label.");
}

/** However it opened, focus moves to an item, so the keys work at once. */
export function focusFirst(menu: ItemsMenu): void {
	menu.focusPending = false;
	focusItem(menu, menu.startAtLast ? -1 : 0);
	menu.startAtLast = false;
}

// APG's keys for a menu. Focus moves between the items themselves, so each one is read as it's
// reached, in browse mode and focus mode alike.
export function onKeydown(menu: ItemsMenu, event: KeyboardEvent): void {
	const { element, trigger } = menu;
	if (event.defaultPrevented || event.isComposing || !isMenuOpen(element)) {
		return;
	}
	// `toggle` comes a task after the menu shows, and a key pressed right after the one that opened it
	// can reach the trigger before focus has moved in. Focus moves in first, so the key acts on the item.
	if (menu.focusPending && event.target === trigger) {
		focusFirst(menu);
	}
	const { key } = event;
	const list = items(element);
	const active = activeElement(element);
	const onTrigger = active === trigger;
	const index = list.indexOf(active as HTMLElement);
	if (key === "Escape") {
		// It goes no further, so a Dialog around the menu stays open.
		event.preventDefault();
		event.stopPropagation();
		menu.dismiss("escape");
	} else if (key === "Tab") {
		// Not canceled, so `Tab` goes on from the trigger, which comes right before the menu, and
		// `Shift+Tab` lands on the trigger itself.
		if (event.shiftKey && !onTrigger) {
			event.preventDefault();
		}
		menu.dismiss("tab");
	} else if (onTrigger) {
		if (key === "ArrowDown" || key === "ArrowUp") {
			event.preventDefault();
			focusItem(menu, key === "ArrowUp" ? -1 : 0);
		}
	} else if (key === "ArrowDown" || key === "ArrowUp") {
		event.preventDefault();
		// They wrap, from the last item to the first and back.
		focusItem(menu, index + (key === "ArrowDown" ? 1 : -1));
	} else if (key === "Home" || key === "End") {
		event.preventDefault();
		focusItem(menu, key === "Home" ? 0 : -1);
	} else if (key === "Enter" && list[index]?.matches(CHECKABLE)) {
		// `Enter` runs a checkbox or radio item and closes the menu, where `Space` and a click keep it
		// open, so people can change several.
		event.preventDefault();
		const item = list[index];
		if (!item || event.repeat || disabled(item)) {
			return;
		}
		menu.dismiss("select");
		item.click();
	} else if (
		key.length === 1 &&
		(key !== " " || menu.typeahead.typing()) &&
		!event.ctrlKey &&
		!event.metaKey &&
		!event.altKey
	) {
		// Disabled items stay in reach, as APG asks, so people learn they're there. Keys pressed with
		// a modifier are shortcuts, which go on to the page.
		event.preventDefault();
		const found = menu.typeahead.find(key, list.map(label), index);
		if (found !== undefined) {
			focusItem(menu, found);
		}
	}
}

function items(element: HTMLElement): Array<HTMLElement> {
	return Array.from(element.querySelectorAll<HTMLElement>(ITEMS));
}

/** An item's label, which typing matches. */
function label(item: HTMLElement): string {
	return item.querySelector('[data-slot="label"]')?.textContent?.trim() ?? "";
}

const disabled = (item: HTMLElement) => item.getAttribute("aria-disabled") === "true";

function focusItem(menu: ItemsMenu, index: number): void {
	const list = items(menu.element);
	const item = list[(index + list.length) % list.length];
	item?.focus();
}
