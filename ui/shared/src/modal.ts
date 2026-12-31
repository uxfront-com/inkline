// What a modal dialog does in the page, with no framework in it: it opens and closes a native
// `<dialog>`, moves focus into it and back out, and asks its owner to close it. `IDialogBase` hands it
// the element, and it reads everything else from that element's attributes as it needs them.
//
// The browser does the rest: `showModal()` puts the dialog in the top layer, above everything else,
// and makes the page behind it inert.
import type { OpenDialog } from "./page.ts";
import { pageState } from "./page.ts";

/**
 * Why a dialog asks to close, or `closed` when it's already closed. The Dialog's own `types.ts` has the
 * same type, since that file is copied into projects and can't import this package.
 */
export type DialogCloseReason = "escape" | "close-button" | "backdrop" | "action" | "closed";

/**
 * The event a dialog asks to close with, on its own element. It's an event and not a callback, since
 * Qwik can't hand a component's function to a module.
 */
export const CLOSE_REQUEST = "inkline-close-request";

/** What can take focus. */
const FOCUSABLE =
	'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/**
 * Where focus goes as a dialog opens, the first of these that can take it. With none, it stays where
 * `showModal()` puts it, on the close button.
 */
const INITIAL_FOCUS = [
	"[data-autofocus], [autofocus]",
	`[data-slot="body"] :is(${FOCUSABLE})`,
	`[data-slot="actions"] :is(${FOCUSABLE})`,
];

/** What a dialog that asks to close says: why, and the value of the button that answered it. */
export interface CloseRequest {
	reason: DialogCloseReason;
	value: string;
}

/**
 * Listens for everything that asks the dialog to close. The signal it returns ends once the dialog is
 * disconnected, so a listener of the component's own can end with it.
 */
export function connectDialog(element: HTMLDialogElement): AbortSignal {
	const controller = new AbortController();
	pageState().controllers.set(element, controller);
	const { signal } = controller;
	const { ownerDocument } = element;
	// On `window`, after every other listener, so a control inside that closes on `Escape` first, like
	// a menu, keeps it with `preventDefault()`.
	ownerDocument.defaultView?.addEventListener("keydown", (event) => onKeydown(element, event), {
		signal,
	});
	// On the document, so a form's own listener can refuse it first.
	ownerDocument.addEventListener("submit", (event) => onSubmit(element, event), { signal });
	element.addEventListener("cancel", (event) => onCancel(element, event), { signal });
	element.addEventListener("close", () => onClose(element), { signal });

	// A press counts only when it starts and ends on the backdrop, so selecting text and letting go
	// outside the panel doesn't close it.
	let pressed = false;
	element.addEventListener("mousedown", (event) => (pressed = isOnBackdrop(element, event)), {
		signal,
	});
	element.addEventListener(
		"click",
		(event) => {
			const dismissed = pressed && isOnBackdrop(element, event);
			pressed = false;
			// An alert dialog needs an answer, so a stray press outside it doesn't count as one.
			if (dismissed && element.getAttribute("role") !== "alertdialog") {
				ask(element, "backdrop");
			}
		},
		{ signal },
	);
	return signal;
}

/** Closes the dialog, gives focus back and lets go of everything it holds. */
export function disconnectDialog(element: HTMLDialogElement): void {
	closeDialog(element);
	pageState().controllers.get(element)?.abort();
}

/** Opens the dialog over the page, and moves focus inside it. */
export function openDialog(element: HTMLDialogElement): void {
	if (element.open) {
		return;
	}
	forget(element);
	const { activeElement } = element.ownerDocument;
	pageState().stack.push({ element, opener: activeElement as HTMLElement | null });
	element.showModal();
	focusInside(element);
}

/** Closes the dialog, and gives focus back to what had it. */
export function closeDialog(element: HTMLDialogElement): void {
	const closed = forget(element);
	element.close();
	// The browser gives focus back too, but not from a dialog that has left the page. A control that's
	// gone can't take focus, so then it's up to the page to move it.
	closed?.opener?.focus();
}

/** Asks the dialog's owner to close it. It stays open until they do. */
function ask(element: HTMLDialogElement, reason: DialogCloseReason, value = ""): void {
	const detail: CloseRequest = { reason, value };
	element.dispatchEvent(new CustomEvent(CLOSE_REQUEST, { detail }));
}

/** What the dialog asks, from the event it asks with. */
export function closeRequest(event: Event): CloseRequest {
	return (event as CustomEvent<CloseRequest>).detail;
}

/** Takes the dialog off the stack, and returns what it was there. */
function forget(element: HTMLDialogElement): OpenDialog | undefined {
	const { stack } = pageState();
	const index = stack.findIndex((dialog) => dialog.element === element);
	return index === -1 ? undefined : stack.splice(index, 1)[0];
}

function focusInside(element: HTMLDialogElement): void {
	for (const selector of INITIAL_FOCUS) {
		for (const control of element.querySelectorAll<HTMLElement>(selector)) {
			control.focus();
			// A hidden control takes no focus, so the next one gets its turn.
			if (element.ownerDocument.activeElement === control) {
				return;
			}
		}
	}
}

function onKeydown(element: HTMLDialogElement, event: KeyboardEvent): void {
	// While text is being composed, `Escape` cancels the composition.
	if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) {
		return;
	}
	if (pageState().stack.at(-1)?.element !== element) {
		return;
	}
	// Otherwise the browser closes the dialog itself, whatever its owner says.
	event.preventDefault();
	ask(element, "escape");
}

// The other ways to ask a dialog to close, like the back gesture on Android. An `<input type="file">`
// inside fires a `cancel` of its own, which bubbles.
function onCancel(element: HTMLDialogElement, event: Event): void {
	// The browser refuses to be turned down twice in a row, and closes the dialog itself.
	if (event.target !== element || !event.cancelable) {
		return;
	}
	event.preventDefault();
	ask(element, "escape");
}

// Something else closed it, like the browser or a script. A dialog its owner closed is off the stack
// by now, and one that's open again is theirs too.
function onClose(element: HTMLDialogElement): void {
	if (element.open) {
		return;
	}
	// The browser has given focus back by now.
	if (forget(element)) {
		ask(element, "closed");
	}
}

// A `<form method="dialog">` would close the dialog itself, so it asks instead, with the value of the
// button that sent it. That button's own `formmethod` wins over the form's `method`.
function onSubmit(element: HTMLDialogElement, event: SubmitEvent): void {
	const form = event.target as HTMLFormElement;
	const { submitter } = event;
	const method = submitter?.getAttribute("formmethod") ?? form.getAttribute("method");
	if (event.defaultPrevented || method?.toLowerCase() !== "dialog") {
		return;
	}
	if (form.closest("dialog") !== element) {
		return;
	}
	event.preventDefault();
	ask(element, "action", submitter?.getAttribute("value") ?? "");
}

/** Whether the press is on the dialog's `::backdrop`, which is the `<dialog>` outside its own box. */
function isOnBackdrop(element: HTMLDialogElement, event: MouseEvent): boolean {
	const { left, right, top, bottom } = element.getBoundingClientRect();
	const { target, clientX: x, clientY: y } = event;
	return target === element && (x < left || x > right || y < top || y > bottom);
}
