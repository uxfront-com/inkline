import type { ToastType } from "./types.ts";

// Every toast in the page, and `toast()`, which anything can call. The list lives here, outside any
// component, so a call from anywhere reaches the Toaster in the layout. Each Toaster reads it through
// `stack.ts`, which shows the first few and queues the rest.
//
// The action's callback stays here, and the Toaster gets only text, since Qwik can't hand a function
// from a module to a component. On a server, `toast()` stores nothing, so one request's toast never
// reaches another's page.

export type { ToastType };

export interface ToastAction {
	/** The button's label, like "Undo", which screen readers hear as a hint when the toast shows. */
	label: string;
	/** Runs when people press it, and the toast closes. Make sure they can do the same elsewhere too. */
	onAction: () => void;
}

export interface ToastOptions {
	/** What the message is about. `warning` and `error` stay until people close them. */
	type?: ToastType;
	/**
	 * Replaces the toast with this ID in place, like "Uploading…" with "Uploaded", rather than adding
	 * one.
	 */
	id?: string;
	/** One shortcut, like Undo. A toast with an action stays until people close it. */
	action?: ToastAction;
}

export interface ToastHandle {
	id: string;
	/** Closes it, like once the page shows what it said. */
	dismiss: () => void;
}

export interface Toast {
	id: string;
	message: string;
	type: ToastType;
	action?: ToastAction;
	/** How many times it was shown again, like for a repeat, which is announced and restarts its time. */
	shown: number;
}

/** Every toast, in the order they were made. */
let toasts: ReadonlyArray<Toast> = [];
/** How many toasts were made, for the next ID. */
let count = 0;
/** How many Toasters are in the page, so `toast()` can warn when nothing would show. */
let toasters = 0;
const listeners = new Set<() => void>();

export const allToasts = (): ReadonlyArray<Toast> => toasts;

/** Calls `listener` after every change to the list, until the function it returns is called. */
export function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	toasters += 1;
	return () => {
		listeners.delete(listener);
		toasters -= 1;
	};
}

function update(next: ReadonlyArray<Toast>): void {
	toasts = next;
	for (const listener of listeners) {
		listener();
	}
}

export function dismissToast(id: string): void {
	if (toasts.some((item) => item.id === id)) {
		update(toasts.filter((item) => item.id !== id));
	}
}

/** Runs the action of the toast with this ID, then closes it. */
export function actOnToast(id: string): void {
	toasts.find((item) => item.id === id)?.action?.onAction();
	dismissToast(id);
}

/**
 * Shows a short message, like "Changes saved", in the Toaster in the page, and announces it politely,
 * without moving focus. The same message again, with the same type and action, shows once and is
 * announced again. On a server it does nothing.
 */
export function toast(
	message: string,
	{ type = "info", id, action }: ToastOptions = {},
): ToastHandle {
	if (typeof document === "undefined") {
		return { id: id ?? "", dismiss: () => {} };
	}
	if (inDevelopment()) {
		if (!toasters) {
			console.warn(
				"[toast] no Toaster is in the page, so nothing shows or is announced: add one to your app's layout.",
			);
		}
		if (!message.trim()) {
			console.warn("[toast] has no message: give it one, since it's what people read and hear.");
		}
	}
	const previous = toasts.find((item) =>
		id === undefined
			? item.message === message && item.type === type && item.action?.label === action?.label
			: item.id === id,
	);
	const next: Toast = previous
		? { ...previous, message, type, action, shown: previous.shown + 1 }
		: { id: id ?? `toast-${(count += 1)}`, message, type, action, shown: 0 };
	update(previous ? toasts.map((item) => (item === previous ? next : item)) : [...toasts, next]);
	return { id: next.id, dismiss: () => dismissToast(next.id) };
}

/**
 * Whether the app runs in development. A module can't read Unframework's `isDev`, so it reads
 * `process.env.NODE_ENV`, which bundlers write in, and production builds drop the warnings with it.
 * Where nothing writes it, like in an Angular app, `process` doesn't exist, and it gives no warnings.
 */
function inDevelopment(): boolean {
	try {
		return process.env.NODE_ENV !== "production";
	} catch {
		return false;
	}
}
