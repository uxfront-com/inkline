// What the browser leaves out of a `popover="auto"` element, with no framework in it. The browser opens
// the popover from a `popovertarget` button, keeps it in the top layer and closes it on `Escape` and on
// a press outside. This places it, moves focus in and back, keeps `aria-expanded` on its trigger, stops
// an `Escape` it used, and works out why it closed. `IPopoverBase` hands it the popover's element, and
// everything else is read from that element's attributes as it's needed.
import { physicalSide, startPosition } from "../../floating/position";
import type { Placement } from "../../floating/position";
import type { PopoverCloseReason } from "./types.ts";

/** The gap to the trigger when the popover's CSS sets no margin. */
const DEFAULT_GAP = 8;
/** The space it keeps from the screen's edge. */
const EDGE = 16;

/** What can take focus. */
const FOCUSABLE =
	'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

interface Popover {
	element: HTMLElement;
	/** The button that opened it, which it's placed beside and gives focus back to. */
	trigger?: HTMLElement;
	/** What had focus when it opened, for a popover your code opened without a trigger. */
	opener?: HTMLElement;
	/** The gap to its trigger, in pixels. */
	gap: number;
	/** The frame it's placed in. */
	frame?: number;
	stopPosition?: () => void;
	/** Takes off the listeners it has while it's open. */
	release?: AbortController;
	/** Why it's closing, when it closes itself. `null` is your code, which fires no `close`. */
	closing?: PopoverCloseReason | null;
	/** What people just did, until the next task, in case the browser closes it for that. */
	noted?: PopoverCloseReason;
	/** Why it closed last. */
	reason: PopoverCloseReason | null;
	/** Whether focus was inside as it closed. */
	returnFocus: boolean;
	/** Takes the listeners off the popover. */
	controller: AbortController;
}

const popovers = new Map<HTMLElement, Popover>();

/** Starts following the popover, or brings it up to date once its `placement` or `arrow` changed. */
export function connectPopover(element: HTMLElement): void {
	const connected = popovers.get(element);
	if (connected) {
		if (connected.stopPosition) place(connected);
		return;
	}
	const controller = new AbortController();
	const popover: Popover = {
		element,
		gap: DEFAULT_GAP,
		reason: null,
		returnFocus: false,
		controller,
	};
	popovers.set(element, popover);
	const { signal } = controller;
	element.addEventListener(
		"beforetoggle",
		(event) => (event.newState === "open" ? opening(popover, event) : closing(popover)),
		{ signal },
	);
	element.addEventListener(
		"toggle",
		(event) => (event.newState === "open" ? opened(popover) : closed(popover)),
		{ signal },
	);
	element.addEventListener("keydown", (event) => onKeydown(popover, event), { signal });
	element.addEventListener("click", (event) => onClick(popover, event), { signal });
	for (const trigger of triggersOf(element)) expand(trigger, false);
	// Its trigger can open it before this runs, since that takes no script.
	if (isPopoverOpen(element)) {
		popover.trigger = triggersOf(element)[0];
		opened(popover);
	}
}

/** Closes the popover and lets go of everything it holds. */
export function disconnectPopover(element: HTMLElement): void {
	const popover = popovers.get(element);
	if (!popover) return;
	const wasOpen = popover.release !== undefined;
	setPopoverOpen(element, false);
	stop(popover);
	popover.controller.abort();
	popovers.delete(element);
	if (!wasOpen) return;
	if (popover.trigger) expand(popover.trigger, false);
	// The browser closes a popover that leaves the page, with no event, and drops the focus it held.
	const active = activeElement(element);
	if (!active || active === element.ownerDocument.body) focusBack(popover);
}

/** Whether the popover is showing, which a `toggle` event says only a task later. */
export function isPopoverOpen(element: HTMLElement): boolean {
	return element.matches(":popover-open");
}

/** Opens or closes the popover from your code, which is never a reason to fire `close`. */
export function setPopoverOpen(element: HTMLElement, open: boolean): void {
	if (open === isPopoverOpen(element)) return;
	if (open) element.showPopover();
	else dismiss(popovers.get(element), null);
}

/** Why the popover closed last, or `null` when your code closed it. */
export function popoverCloseReason(element: HTMLElement): PopoverCloseReason | null {
	return popovers.get(element)?.reason ?? null;
}

/** What's focused in the element's document, or in its shadow root. */
function activeElement(element: HTMLElement): Element | null {
	const root = element.getRootNode();
	return "activeElement" in root
		? (root as Document | ShadowRoot).activeElement
		: element.ownerDocument.activeElement;
}

/**
 * The buttons that open the popover. It reads the property, since an Angular host that keeps the
 * `popovertarget` attribute has none. A button inside the popover, like its close button, isn't one.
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

/**
 * The browser gives a `popovertarget` button its expanded state, but only in the accessibility tree.
 * The Button's expanded style and agents read the attribute.
 */
function expand(trigger: HTMLElement, open: boolean): void {
	trigger.setAttribute("aria-expanded", String(open));
}

function opening(popover: Popover, event: ToggleEvent): void {
	const { element } = popover;
	// TypeScript doesn't know `source`, the button that opened it, and Safari has none yet.
	const { source } = event as ToggleEvent & { source?: Element | null };
	popover.trigger = source instanceof HTMLElement ? source : triggersOf(element)[0];
	const active = activeElement(element);
	popover.opener = active instanceof HTMLElement ? active : undefined;
	// Read while it's closed: once a popover is open, `auto` computes to the margin the browser uses.
	// It's read without the margin `startPosition` cleared the last time.
	element.style.margin = "";
	const margin = Number.parseFloat(getComputedStyle(element).marginTop);
	popover.gap = Number.isNaN(margin) ? DEFAULT_GAP : margin;
	// The browser shows it after this event, and `toggle` can come after it has painted.
	popover.frame = requestAnimationFrame(() => {
		if (isPopoverOpen(element) && !popover.stopPosition) place(popover);
	});
}

function opened(popover: Popover): void {
	const { element, trigger } = popover;
	if (!popover.stopPosition) place(popover);
	if (trigger) expand(trigger, true);
	listen(popover);
	// The browser has already focused an `autofocus` control in it.
	if (!element.contains(activeElement(element))) initialFocus(element)?.focus();
}

function closing(popover: Popover): void {
	const { element, trigger } = popover;
	popover.returnFocus = element.contains(activeElement(element));
	popover.reason = popover.closing === undefined ? (popover.noted ?? "closed") : popover.closing;
	popover.closing = undefined;
	stop(popover);
	if (trigger) expand(trigger, false);
}

function closed(popover: Popover): void {
	const { element, returnFocus } = popover;
	popover.returnFocus = false;
	// The browser gives focus back to what had it before, which isn't the trigger in Safari, where a
	// click focuses no button. It stays where it is once it has moved somewhere else.
	const active = activeElement(element);
	const nowhere = !active || active === element.ownerDocument.body || element.contains(active);
	if (returnFocus && nowhere) focusBack(popover);
}

function focusBack({ trigger, opener }: Popover): void {
	(trigger ?? opener)?.focus();
}

/** Places the popover beside its trigger. With no trigger, it stays where its CSS puts it. */
function place(popover: Popover): void {
	const { element, trigger, gap } = popover;
	popover.stopPosition?.();
	if (!trigger) return;
	const placement = element.getAttribute("data-placement") as Placement;
	// With a side, its CSS no longer places it, which would squeeze it into the room on that side while
	// it's measured.
	element.setAttribute("data-side", physicalSide(placement, getComputedStyle(trigger).direction));
	popover.stopPosition = startPosition(trigger, element, {
		placement,
		offset: gap,
		padding: EDGE,
		arrow: element.querySelector<HTMLElement>(':scope > [data-slot="arrow"]'),
		fitHeight: true,
	});
}

/** Lets go of what it holds only while it's open. */
function stop(popover: Popover): void {
	if (popover.frame !== undefined) cancelAnimationFrame(popover.frame);
	popover.frame = undefined;
	popover.stopPosition?.();
	popover.stopPosition = undefined;
	popover.release?.abort();
	popover.release = undefined;
}

/**
 * The control marked with `data-autofocus` or `autofocus`, or else the first one in the body, and then
 * the close button.
 */
function initialFocus(element: HTMLElement): HTMLElement | null {
	return (
		element.querySelector<HTMLElement>("[data-autofocus], [autofocus]") ??
		element.querySelector('[data-slot="body"]')?.querySelector<HTMLElement>(FOCUSABLE) ??
		element.querySelector<HTMLElement>('[data-slot="close"]')
	);
}

function dismiss(popover: Popover | undefined, reason: PopoverCloseReason | null): void {
	if (!popover) return;
	popover.closing = reason;
	popover.element.hidePopover();
}

function note(popover: Popover, reason: PopoverCloseReason): void {
	popover.noted = reason;
	setTimeout(() => (popover.noted = undefined));
}

/** Listens, while it's open, to what closes it elsewhere on the page. */
function listen(popover: Popover): void {
	popover.release?.abort();
	const release = new AbortController();
	popover.release = release;
	const { element, trigger } = popover;
	const { signal } = release;
	const capture = { signal, capture: true };
	const document = element.ownerDocument;

	// The browser closes it on a press that starts and ends outside it and its triggers.
	let outside = false;
	const isOutside = ({ target }: Event) =>
		!element.contains(target as Node) && !targetsPopover(element, target);
	document.addEventListener("pointerdown", (event) => (outside = isOutside(event)), capture);
	document.addEventListener(
		"pointerup",
		(event) => {
			if (outside && isOutside(event)) note(popover, "outside");
			outside = false;
		},
		capture,
	);
	document.addEventListener(
		"click",
		({ target }) => {
			if (targetsPopover(element, target)) note(popover, "trigger");
		},
		capture,
	);
	// On the window, after everything else, so it only hears an `Escape` that nothing else took.
	window.addEventListener(
		"keydown",
		(event) => {
			if (event.key === "Escape" && !event.defaultPrevented) note(popover, "escape");
		},
		{ signal },
	);

	const onEscape = (event: KeyboardEvent) => onKeydown(popover, event);
	trigger?.addEventListener("keydown", onEscape, { signal });

	// A dialog can take `Escape` and cancel it, which would close the dialog around a popover that's
	// still open. So inside one, the popover listens on the dialog's parts too, which hear the key after
	// the control that has focus and before the dialog does.
	const dialog = element.parentElement?.closest("dialog");
	if (!dialog) return;
	for (const part of Array.from(dialog.children)) {
		(part as HTMLElement).addEventListener("keydown", onEscape, { signal });
	}
	// With focus on the dialog itself, like after a press on its text, none of its parts hears the key.
	dialog.addEventListener(
		"keydown",
		(event) => {
			if (event.target === dialog) onEscape(event);
		},
		capture,
	);
	// A dialog that closes takes the popover with it.
	dialog.addEventListener("close", () => dismiss(popover, "closed"), { signal });
}

/** Whether a press on `target` is one on a trigger of the popover. */
function targetsPopover(element: HTMLElement, target: EventTarget | null): boolean {
	const button =
		target instanceof Element ? target.closest<HTMLButtonElement>("button[popovertarget]") : null;
	return button !== null && isTrigger(element, button);
}

function onKeydown(popover: Popover, event: KeyboardEvent): void {
	const { element } = popover;
	if (event.key !== "Escape" || event.defaultPrevented || !isPopoverOpen(element)) return;
	// With another popover open inside it, the key is that one's.
	if (element.querySelector(":popover-open")) return;
	// It goes no further, so a dialog around it stays open, and the browser closes nothing else.
	event.preventDefault();
	event.stopPropagation();
	dismiss(popover, "escape");
}

function onClick(popover: Popover, event: MouseEvent): void {
	const { element } = popover;
	const close = (event.target as Element).closest('[data-slot="close"]');
	// A popover inside this one has a close button of its own.
	if (close?.closest("[popover]") === element) dismiss(popover, "close-button");
}
