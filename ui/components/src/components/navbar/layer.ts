// What a Navbar does in the page beyond the browser's own popover, with no framework in it. The browser
// opens and closes the folded search from `popovertarget`, with no script. This moves focus into its
// field, closes it once people are done with it, and tells the page how tall a bar that stays is.
//
// The stylesheet decides where the search folds, so a breakpoint of the page's own works too.
import { isComposing } from "../../options/filtering";

/** On the page, how tall a bar that stays is, which the recipe's `scroll-padding-top` reads. */
const HEIGHT = "--navbar--height";

const observers = new WeakMap<HTMLElement, ResizeObserver>();
const connections = new WeakMap<HTMLElement, AbortController>();

const partOf = (bar: HTMLElement, slot: string) =>
	bar.querySelector<HTMLElement>(`:scope > [data-slot="${slot}"]`);
const isIn = (part: HTMLElement | null, target: EventTarget | null) =>
	part?.contains(target as Node | null) ?? false;

/**
 * Keeps the bar's height on the page while it stays. A second row or larger text makes the bar taller,
 * so no fixed number is right.
 */
export function followHeight(bar: HTMLElement, stays: boolean): void {
	const page = bar.ownerDocument.documentElement;
	const observer = observers.get(bar);
	if (observer) {
		observer.disconnect();
		observers.delete(bar);
		page.style.removeProperty(HEIGHT);
	}
	if (!stays) return;
	const next = new ResizeObserver(() =>
		page.style.setProperty(HEIGHT, `${bar.getBoundingClientRect().height}px`),
	);
	next.observe(bar);
	observers.set(bar, next);
}

/**
 * Follows the search. It listens on the bar and looks for the parts each time, so the button can be the
 * app's own, and the search can come and go.
 */
export function connectSearch(bar: HTMLElement): void {
	const controller = new AbortController();
	const { signal } = controller;
	connections.set(bar, controller);

	// It doesn't bubble, so it's heard on its way down.
	bar.addEventListener("toggle", (event) => onToggle(bar, event), { signal, capture: true });
	// Before the browser opens the search, which remembers what had focus.
	bar.addEventListener("click", (event) => onClick(bar, event), { signal, capture: true });
	bar.addEventListener("keydown", (event) => onKeydown(bar, event), { signal });
	bar.addEventListener(
		"submit",
		({ target }) => {
			if (isIn(partOf(bar, "search"), target)) closeSearch(bar);
		},
		{ signal },
	);
	bar.ownerDocument.addEventListener("focusin", (event) => onFocusin(bar, event), { signal });
	bar.ownerDocument.defaultView?.addEventListener("resize", () => onResize(bar), { signal });
}

export function disconnectSearch(bar: HTMLElement): void {
	connections.get(bar)?.abort();
	connections.delete(bar);
}

function closeSearch(bar: HTMLElement): void {
	const search = partOf(bar, "search");
	if (search?.matches(":popover-open")) search.hidePopover();
}

/** `autofocus` on the field would do this with no script, and take focus as a wide page loads. */
function onToggle(bar: HTMLElement, event: ToggleEvent): void {
	const search = partOf(bar, "search");
	if (event.target !== search || event.newState !== "open") return;
	search?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
}

/** Safari focuses no button on a click, and then `Escape` has nothing to give focus back to. */
function onClick(bar: HTMLElement, { target }: MouseEvent): void {
	const button = (target as Element).closest<HTMLElement>("[popovertarget]");
	if (isIn(partOf(bar, "search-toggle"), button)) button?.focus({ preventScroll: true });
}

/**
 * In Chrome and Firefox, `Escape` in a search field with text in it clears the text, and the search
 * stays open. One press closes it here, and the text is still there when people come back.
 */
function onKeydown(bar: HTMLElement, event: KeyboardEvent): void {
	if (event.key !== "Escape" || event.defaultPrevented || isComposing(event)) return;
	const search = partOf(bar, "search");
	if (!isIn(search, event.target) || !search?.matches(":popover-open")) return;
	event.preventDefault();
	search.hidePopover();
}

/**
 * The open search covers the top of the page, so it goes once focus is anywhere else. Safari focuses no
 * button on a press, and gives focus to what's around it instead. That can be around the bar too, and
 * the search stays then, or the click would open it again.
 */
function onFocusin(bar: HTMLElement, { target }: FocusEvent): void {
	if (isIn(partOf(bar, "search"), target) || isIn(partOf(bar, "search-toggle"), target)) return;
	if (!(target as Element).contains(bar)) closeSearch(bar);
}

/** Once its button is gone, the search is back in the bar. */
function onResize(bar: HTMLElement): void {
	const toggle = partOf(bar, "search-toggle");
	if (toggle && getComputedStyle(toggle).display === "none") closeSearch(bar);
}

/** What names a button that has no text of its own. */
const NAMED = 'img[alt]:not([alt=""]), [aria-label]:not([aria-label=""])';

/**
 * What's wrong with the search's button, for a warning in development. An app can add its button later,
 * so an empty slot isn't a mistake yet.
 */
export function searchProblems(bar: HTMLElement): Array<string> {
	const search = partOf(bar, "search");
	const button = partOf(bar, "search-toggle")?.querySelector("button, [popovertarget]");
	if (!search || !button) return [];
	const problems: Array<string> = [];
	if (button.getAttribute("popovertarget") !== search.id)
		problems.push(
			"The button in the `toggle` slot doesn't open the search. Set its `popovertarget` to `controls`.",
		);
	const named =
		button.textContent.trim() ||
		button.getAttribute("aria-label")?.trim() ||
		button.hasAttribute("aria-labelledby") ||
		button.querySelector(NAMED);
	if (!named)
		problems.push(
			'The button in the `toggle` slot has no name. Give it a text or an `aria-label`, like "Search".',
		);
	return problems;
}
