import { announce, prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { actOnToast, allToasts, dismissToast, subscribe } from "./toast";
import type { Toast } from "./toast";
import type { ToastType, ToastView } from "./types.ts";

// Everything a Toaster does in the page, with no framework in it, so `IToasterBase` only renders what
// this says shows. It keeps the queue, the timers and their pauses, the hotkey, `Escape`, where focus
// goes back, the presses on each toast's buttons and where the stack sits. It speaks through the page's
// one live region, `announcer.ts`.
//
// The stack is the Toaster's `<section>`, a `popover="manual"`, so it's in the top layer, above a
// Dialog's backdrop. While a modal dialog is open, the rest of the page is inert, so the section moves
// into the dialog on top, and the live region with it, and back once it closes. It watches the `open`
// attribute in the page, so it works for any `<dialog>`, not only Inkline's. Only the section moves,
// since moving the component's own root would break the framework's next update around it.
//
// It tells the component what to show with a `CHANGE` event on the section, since Qwik can't hand a
// component's function to a module.

/** The event the section gets each time what it shows changes. Read it with `shownToasts`. */
export const CHANGE = "inkline-toasts-change";

// Reading takes about 250ms a word, slower with low vision, so longer text stays longer: 6 seconds up
// to 7 words, then 300ms more for each.
const READING_BASE = 4000;
const READING_PER_WORD = 300;

export interface StackOptions {
	hotkey: string | null;
	max: number;
	duration: number | null;
	actionHint: string;
	typeLabels: Record<Exclude<ToastType, "info">, string>;
}

interface Stack {
	/** Where the component rendered the section, which it goes back to. */
	home: Element;
	options: StackOptions;
	controller: AbortController;
	/** Each timed toast's timer, and which showing of it the timer is for. */
	timers: Map<string, { shown: number; timer: number }>;
	/** Which showing of each toast was announced. */
	announced: Map<string, number>;
	view: Array<ToastView>;
	/** The modal dialogs open in the page, in the order they opened, so the last is on top. */
	modals: Array<HTMLDialogElement>;
	/** What had focus before it came into the stack, which gets it back when the last toast goes. */
	returnTo?: HTMLElement;
	hovered: boolean;
	resizes?: ResizeObserver;
}

const stacks = new WeakMap<HTMLElement, Stack>();

/** The toasts the section shows, newest first. */
export const shownToasts = (section: HTMLElement): Array<ToastView> =>
	stacks.get(section)?.view ?? [];

const visible = (stack: Stack): ReadonlyArray<Toast> => allToasts().slice(0, stack.options.max);

const toastElement = (section: HTMLElement, id: string): HTMLElement | undefined =>
	[...section.querySelectorAll<HTMLElement>("[data-id]")].find((el) => el.dataset.id === id);

/** Starts the stack on the section, once the component has mounted. */
export function connectToaster(section: HTMLElement, options: StackOptions): AbortSignal {
	const controller = new AbortController();
	const { signal } = controller;
	const stack: Stack = {
		home: section.parentElement ?? section.ownerDocument.body,
		options,
		controller,
		timers: new Map(),
		announced: new Map(),
		view: [],
		modals: [...section.ownerDocument.querySelectorAll<HTMLDialogElement>("dialog")].filter(
			(dialog) => dialog.matches(":modal"),
		),
		hovered: false,
	};
	stacks.set(section, stack);
	// The live region has to be in the page before the first toast is announced.
	prepareAnnouncer(section);
	signal.addEventListener(
		"abort",
		subscribe(() => render(section)),
	);

	const retime = () => time(section);
	// After the event, so `document.activeElement` has moved.
	section.addEventListener(
		"mouseenter",
		() => {
			stack.hovered = true;
			retime();
		},
		{ signal },
	);
	section.addEventListener(
		"mouseleave",
		() => {
			stack.hovered = false;
			retime();
		},
		{ signal },
	);
	section.addEventListener("focusout", () => setTimeout(retime), { signal });
	section.addEventListener(
		"focusin",
		(event) => {
			const from = event.relatedTarget as HTMLElement | null;
			if (from && !section.contains(from)) {
				stack.returnTo = from;
			}
			retime();
		},
		{ signal },
	);
	section.addEventListener(
		"click",
		(event) => {
			const button = (event.target as Element).closest('[data-slot="action"],[data-slot="close"]');
			const id = button?.closest<HTMLElement>("[data-id]")?.dataset.id;
			if (!button || !id) return;
			if (button.getAttribute("data-slot") === "action") actOnToast(id);
			else dismissToast(id);
		},
		{ signal },
	);
	// `Escape` closes the toast that has focus, and goes no further, so a Dialog around it stays open.
	section.addEventListener(
		"keydown",
		(event) => {
			const id = (event.target as Element).closest<HTMLElement>("[data-id]")?.dataset.id;
			if (event.key !== "Escape" || event.defaultPrevented || !id) return;
			event.preventDefault();
			event.stopPropagation();
			dismissToast(id);
		},
		{ signal },
	);
	// The hotkey moves focus to the newest toast, which screen readers read, and `Tab` goes on to its
	// buttons.
	window.addEventListener(
		"keydown",
		(event) => {
			const newest = stack.view[0];
			if (!stack.options.hotkey || event.key !== stack.options.hotkey || !newest) return;
			event.preventDefault();
			toastElement(section, newest.id)?.focus();
		},
		{ signal },
	);
	window.addEventListener("blur", retime, { signal });
	window.addEventListener("focus", retime, { signal });
	section.ownerDocument.addEventListener("visibilitychange", retime, { signal });

	// A dialog that opens or closes, or leaves the page, moves the stack and the region.
	const dialogs = new MutationObserver((records) => {
		const before = stack.modals;
		for (const { type, target } of records) {
			if (type !== "attributes" || target.nodeName !== "DIALOG") continue;
			const dialog = target as HTMLDialogElement;
			stack.modals = stack.modals.filter((open) => open !== dialog);
			if (dialog.matches(":modal")) stack.modals.push(dialog);
		}
		stack.modals = stack.modals.filter((dialog) => dialog.isConnected);
		if (stack.modals.length !== before.length || stack.modals.some((d, i) => d !== before[i])) {
			place(section);
		}
	});
	dialogs.observe(section.ownerDocument, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ["open"],
	});
	signal.addEventListener("abort", () => dialogs.disconnect());

	// On a phone, the on-screen keyboard covers the bottom of the screen without moving fixed content,
	// so the stack rises above it.
	const fitted = () => fit(section);
	stack.resizes = new ResizeObserver(fitted);
	stack.resizes.observe(section);
	window.visualViewport?.addEventListener("resize", fitted, { signal });
	window.visualViewport?.addEventListener("scroll", fitted, { signal });
	signal.addEventListener("abort", () => stack.resizes?.disconnect());

	// After the component's first render, with what's already queued.
	setTimeout(() => render(section));
	return signal;
}

/** Takes new props, like a new `max`. */
export function updateToaster(section: HTMLElement, options: StackOptions): void {
	const stack = stacks.get(section);
	if (!stack) return;
	stack.options = options;
	render(section);
}

/** Stops the stack, once the component leaves the page. */
export function disconnectToaster(section: HTMLElement): void {
	const stack = stacks.get(section);
	if (!stack) return;
	for (const { timer } of stack.timers.values()) clearTimeout(timer);
	stack.controller.abort();
	releaseAnnouncer(section);
	stacks.delete(section);
	section.ownerDocument.documentElement.style.scrollPaddingBlockEnd = "";
	// A section in a dialog goes back with the component's root, or, once the root has left the page,
	// leaves the dialog too.
	if (section.parentElement !== stack.home) {
		if (stack.home.isConnected) stack.home.append(section);
		else section.remove();
	}
}

/** Works out what shows, tells the component, then places, times and announces it. */
function render(section: HTMLElement): void {
	const stack = stacks.get(section);
	if (!stack) return;
	const before = stack.view;
	// Newest first, so the newest is the first one people reach.
	const view = [...visible(stack)].reverse().map(({ id, message, type, action }) => ({
		id,
		message,
		type,
		typeLabel: type === "info" ? "" : stack.options.typeLabels[type],
		action: action?.label ?? "",
	}));
	// A toast that closes with focus in it hands focus to the one that takes its place, or the one
	// before it, or else back to where it was, so it's never lost.
	const active = section.ownerDocument.activeElement;
	const closing = before.findIndex(
		(item) =>
			!view.some((next) => next.id === item.id) && toastElement(section, item.id)?.contains(active),
	);
	stack.view = view;
	section.dispatchEvent(new CustomEvent(CHANGE));
	place(section);
	time(section);
	// Once the component has rendered the new toasts.
	queueMicrotask(() => speak(section));
	if (closing !== -1) {
		const next = view[Math.min(closing, view.length - 1)];
		requestAnimationFrame(() => {
			const el = next && toastElement(section, next.id);
			if (el) {
				el.focus();
			} else {
				stack.returnTo?.focus();
				stack.returnTo = undefined;
			}
		});
	}
}

/**
 * Puts the section in the modal dialog on top, or back where the component rendered it, with the live
 * region, and shows it only while it has toasts.
 */
function place(section: HTMLElement): void {
	const stack = stacks.get(section);
	if (!stack) return;
	const target =
		[...stack.modals].reverse().find((dialog) => dialog.isConnected && dialog.matches(":modal")) ??
		stack.home;
	if (section.parentElement !== target && target.isConnected) {
		// Moving a popover closes it, so it opens again below.
		if (section.matches(":popover-open")) section.hidePopover();
		target.append(section);
	}
	// Each time it moves, the region goes with it, before any toast needs it.
	prepareAnnouncer(section);
	const showing = stack.view.length > 0;
	if (showing !== section.matches(":popover-open")) {
		if (showing) section.showPopover();
		else section.hidePopover();
	}
	fit(section);
}

/**
 * Starts a timer for each toast that closes on its own, and stops them all while people point at the
 * stack, while focus is in it and while the page is in the background, since that's when they're
 * reading it, or can't. Each gets its full time again after.
 */
function time(section: HTMLElement): void {
	const stack = stacks.get(section);
	if (!stack) return;
	const doc = section.ownerDocument;
	const paused =
		stack.hovered || section.contains(doc.activeElement) || doc.hidden || !doc.hasFocus();
	const items = visible(stack);
	for (const [id, { timer }] of stack.timers) {
		if (paused || !items.some((item) => item.id === id)) {
			clearTimeout(timer);
			stack.timers.delete(id);
		}
	}
	const { duration } = stack.options;
	if (paused || duration === null) return;
	for (const item of items) {
		// A toast with an action, a warning or an error stays until people close it.
		if (item.action || item.type === "warning" || item.type === "error") continue;
		const current = stack.timers.get(item.id);
		if (current?.shown === item.shown) continue;
		if (current) clearTimeout(current.timer);
		const words = item.message.trim().split(/\s+/).length;
		stack.timers.set(item.id, {
			shown: item.shown,
			timer: window.setTimeout(
				() => dismissToast(item.id),
				Math.max(duration, READING_BASE + READING_PER_WORD * words),
			),
		});
	}
}

/**
 * Announces each toast once, as it shows, or again when it's shown again, like a repeat, with its
 * type and a hint for its action, but never its close button. Toasts that show together are
 * announced together.
 */
function speak(section: HTMLElement): void {
	const stack = stacks.get(section);
	if (!stack) return;
	const items = visible(stack);
	for (const id of stack.announced.keys()) {
		if (!items.some((item) => item.id === id)) stack.announced.delete(id);
	}
	const fresh = items.filter((item) => stack.announced.get(item.id) !== item.shown);
	for (const item of fresh) stack.announced.set(item.id, item.shown);
	if (!fresh.length) return;
	const { typeLabels, actionHint } = stack.options;
	announce(
		section,
		fresh
			.map((item) => {
				const message =
					item.type === "info" ? item.message : `${typeLabels[item.type]}: ${item.message}`;
				return item.action
					? `${message}. ${actionHint.replaceAll("{action}", item.action.label)}`
					: message;
			})
			.join(". "),
	);
}

/**
 * Lifts the stack above the on-screen keyboard and, while it shows, leaves room for it at the bottom
 * of the page when the browser scrolls focus into view, so it never hides what has focus.
 */
function fit(section: HTMLElement): void {
	const viewport = window.visualViewport;
	const keyboard = viewport
		? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
		: 0;
	section.style.setProperty("--toast--keyboard-inset", `${keyboard}px`);
	const height = section.matches(":popover-open") ? section.offsetHeight : 0;
	section.ownerDocument.documentElement.style.scrollPaddingBlockEnd = height
		? `${height + keyboard}px`
		: "";
}
