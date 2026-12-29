// What a Confirm Dialog does in the page, with no framework in it: which question it shows, what a press
// answers, and one question closing before the next one opens. `IConfirmDialogBase` hands it the
// `<dialog>`, hears about each change from an event on that element, and draws what `currentView()` gives.
import { closeDialog } from "../dialog/modal";
import {
	accept,
	addHost,
	decline,
	firstQuestion,
	hasHosts,
	isFirstHost,
	questionShown,
	removeHost,
	withdraw,
} from "./confirm";
import type { Question } from "./confirm.ts";
import { dialogClosed, keepFocus } from "./focus";
import type { ConfirmDialogView } from "./types.ts";

/** Fires on the `<dialog>` when what it shows has changed. */
export const VIEW_CHANGE = "inkline-confirm-dialog-change";

/** The component's own words, for a question that doesn't bring its own. */
export interface HostWords {
	cancelLabel: string;
	errorMessage: string;
}

interface Host {
	words: HostWords;
	/** The question that shows, or nothing while it's closed. */
	question: Question | undefined;
	view: ConfirmDialogView | undefined;
	/**
	 * Whether a press began while the question showed. The second click of a double-click on the control
	 * that asked lands on a button here, and nobody has read the question by then.
	 */
	pressed: boolean;
	/** One question is closing, and the next one waits for it. */
	changing: boolean;
	/** Goes on to the next question, once the framework has drawn this one closed. */
	onDrawnClosed: (() => void) | undefined;
	controller: AbortController;
}

const connected = new Map<HTMLDialogElement, Host>();

/** What the dialog shows, or nothing while it's closed. */
export const currentView = (element: HTMLDialogElement): ConfirmDialogView | undefined =>
	connected.get(element)?.view;

/** Starts showing questions in the dialog. The signal it returns ends once the dialog is disconnected. */
export function connectHost(element: HTMLDialogElement, words: HostWords): AbortSignal {
	const controller = new AbortController();
	const { signal } = controller;
	const host: Host = {
		words,
		question: undefined,
		view: undefined,
		pressed: false,
		changing: false,
		onDrawnClosed: undefined,
		controller,
	};
	connected.set(element, host);
	element.addEventListener("mousedown", (event) => onMousedown(host, event), {
		signal,
		capture: true,
	});
	element.addEventListener("keydown", onKeydown, { signal, capture: true });
	element.addEventListener("click", (event) => onClick(host, event), { signal });
	addHost(element, () => render(element, host));
	return signal;
}

export function disconnectHost(element: HTMLDialogElement): void {
	const host = connected.get(element);
	if (!host) {
		return;
	}
	const { question } = host;
	host.controller.abort();
	connected.delete(element);
	removeHost(element);
	// With another Confirm Dialog in the page, the question goes on there.
	if (question && !hasHosts()) {
		void dialogClosed(element).then(() => keepFocus(question));
	}
}

export function updateWords(element: HTMLDialogElement, words: HostWords): void {
	const host = connected.get(element);
	if (host) {
		host.words = words;
		render(element, host);
	}
}

/** The component has drawn itself closed. */
export function drawnClosed(element: HTMLDialogElement): void {
	connected.get(element)?.onDrawnClosed?.();
}

/**
 * The Dialog asks to close. `closed` means the browser has already closed it, like after a second back
 * gesture on Android.
 */
export function onCloseRequest(element: HTMLDialogElement, reason: string): void {
	const question = connected.get(element)?.question;
	if (question) {
		(reason === "closed" ? withdraw : decline)(question);
	}
}

/** `detail` counts the clicks of a press, and it's 0 from a keyboard. */
function onMousedown(host: Host, event: MouseEvent): void {
	host.pressed ||= event.detail <= 1;
}

/**
 * The key that asked, `Enter` on a button or `Escape` in a form, goes on repeating here as long as it's
 * held down. Each repeat would answer no, land back on what asked and ask again. It's heard on its way
 * down, since the Dialog leaves an `Escape` that's prevented alone.
 */
function onKeydown(event: KeyboardEvent): void {
	if (event.repeat && (event.key === "Enter" || event.key === "Escape")) {
		event.preventDefault();
	}
}

function onClick(host: Host, event: MouseEvent): void {
	const button = (event.target as Element).closest('[data-slot="cancel"], [data-slot="confirm"]');
	if (!button || !host.question || (event.detail > 1 && !host.pressed)) {
		return;
	}
	if (button.getAttribute("data-slot") === "confirm") {
		void accept(host.question);
	} else {
		decline(host.question);
	}
}

/**
 * Shows the first question. One closes before the next one opens: in between, the code that asked runs,
 * and focus finds its place, so the next one gives it back to the right thing.
 */
function render(element: HTMLDialogElement, host: Host): void {
	if (host.changing || !isFirstHost(element)) {
		return;
	}
	const question = firstQuestion();
	const before = host.question;
	if (before && before !== question) {
		host.question = undefined;
		host.changing = true;
		// Now, and not as the framework draws it, since the code that asked may close a Dialog under this
		// one. That Dialog gives focus back as it closes, which does nothing while this one is still open.
		closeDialog(element);
		// Heard before the next one opens. React draws two changes at once when it can, so it would skip the
		// closed one and go from one open question to the next, and the dialog would stay closed.
		const drawn = new Promise<void>((resolve) => {
			host.onDrawnClosed = resolve;
		});
		show(element, host, undefined);
		void showNext(element, host, before, drawn);
		return;
	}
	if (!question) {
		return;
	}
	if (!before) {
		host.pressed = false;
		host.question = question;
		questionShown(question);
	}
	show(element, host, viewOf(question, host.words));
}

async function showNext(
	element: HTMLDialogElement,
	host: Host,
	before: Question,
	drawn: Promise<void>,
): Promise<void> {
	await dialogClosed(element);
	void keepFocus(before);
	await drawn;
	host.changing = false;
	if (connected.has(element)) {
		render(element, host);
	}
}

function show(element: HTMLDialogElement, host: Host, view: ConfirmDialogView | undefined): void {
	host.view = view;
	element.dispatchEvent(new CustomEvent(VIEW_CHANGE));
}

function viewOf(
	{ options, busy, failed, failures, error }: Question,
	words: HostWords,
): ConfirmDialogView {
	return {
		title: options.title,
		description: options.description ?? "",
		confirmLabel: options.confirmLabel,
		cancelLabel: options.cancelLabel || words.cancelLabel,
		destructive: options.destructive ?? false,
		busy,
		errors: failed ? [{ id: failures, text: error || words.errorMessage }] : [],
	};
}
