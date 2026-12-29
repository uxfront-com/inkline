// Every question that waits for an answer, and `confirmDialog()`, which anything can call. The list
// lives here, outside any component, so a call from anywhere reaches the Confirm Dialog in the layout,
// which reads it through `host.ts`.
//
// The callbacks stay here, and the component gets only text, since Qwik can't hand a function from a
// module to a component. On a server, `confirmDialog()` keeps nothing, so one request's question never
// reaches another's page.

export interface ConfirmDialogOptions {
	/** The question, about the thing by name, like "Delete Atlas?". */
	title: string;
	/** What happens if people say yes, in a sentence or two, like what will be lost. */
	description?: string;
	/** The button that says yes, named by what it does, like "Delete project". */
	confirmLabel: string;
	/** The button that changes nothing, like "Keep project". The Confirm Dialog's own is "Cancel". */
	cancelLabel?: string;
	/** For an action that destroys something. The yes button is drawn in the error color. */
	destructive?: boolean;
	/** The action. The question stays open until it's done, and shows an error when it throws or rejects. */
	// oxlint-disable-next-line quality/no-unknown-returns -- An action can return anything, like `fetch()` does, and nothing here reads it.
	onConfirm?: () => unknown;
	/** What to say when `onConfirm` fails: text, or a function that takes the error. */
	errorMessage?: string | ((error: unknown) => string);
	/** Where focus goes when the control that asked is gone, like the next row's button. */
	returnFocus?: () => HTMLElement | null | undefined;
	/** Takes the question back, like when people leave the page it's about. The answer is then `false`. */
	signal?: AbortSignal;
}

/** Where a question was asked from, for focus to go back to. */
export interface Asker {
	element: Element | null;
	/** What was around it, nearest first, for when it's gone. */
	around: Array<Element>;
}

export interface Question {
	options: ConfirmDialogOptions;
	asker: Asker;
	/** Its action is running. */
	busy: boolean;
	/** Its action failed, and people can try again. */
	failed: boolean;
	/** How many times it failed. */
	failures: number;
	/** What `errorMessage` gave for the failure, or nothing. */
	error: string;
	/** Settles the promise that `confirmDialog()` gave. */
	answer: (yes: boolean) => void;
}

/** Every question, in the order they show. */
const questions: Array<Question> = [];
/** The Confirm Dialogs in the page, with what to call after a change to a question. The first one shows them. */
const hosts = new Map<HTMLElement, () => void>();
/**
 * What the next question needs to know about the page. It's an object, since Qwik's optimizer can move
 * a function that assigns a `let` of this module into the component, where it's an import.
 */
const remembered: {
	/** What people pressed last. Safari doesn't focus a button that's clicked, so there it's what asked. */
	pressed: Element | null;
	/** The question that showed last. */
	shown: Question | null;
} = { pressed: null, shown: null };

export const firstQuestion = (): Question | undefined => questions[0];

/** Whether this Confirm Dialog is the one that shows the questions. */
export const isFirstHost = (element: HTMLElement): boolean => hosts.keys().next().value === element;

export const hasHosts = (): boolean => hosts.size > 0;

function notify(): void {
	for (const onChange of hosts.values()) {
		onChange();
	}
}

function notePress(event: Event): void {
	remembered.pressed = (event.target as Element).closest("button, a[href], [tabindex]");
}

/** A Confirm Dialog says that it's in the page, and calls `onChange` after every change to a question. */
export function addHost(element: HTMLElement, onChange: () => void): void {
	if (!hosts.size) {
		document.addEventListener("click", notePress, { capture: true });
	}
	hosts.set(element, onChange);
}

/** The next Confirm Dialog takes over. Once the last one leaves, nobody can answer, so every question is a no. */
export function removeHost(element: HTMLElement): void {
	hosts.delete(element);
	if (hosts.size) {
		notify();
		return;
	}
	document.removeEventListener("click", notePress, { capture: true });
	remembered.pressed = null;
	remembered.shown = null;
	while (questions[0]) {
		withdraw(questions[0]);
	}
}

/** A Confirm Dialog says which question it shows. */
export function questionShown(question: Question): void {
	remembered.shown = question;
}

function findAsker(): Asker {
	const { activeElement, body } = document;
	const element = activeElement && activeElement !== body ? activeElement : remembered.pressed;
	// A question asked from inside a Confirm Dialog, or as one closes, comes from where the last one did.
	if (remembered.shown && [...hosts.keys()].some((host) => host.contains(element))) {
		return remembered.shown.asker;
	}
	const around: Array<Element> = [];
	for (let el = element?.parentElement; el && el !== body; el = el.parentElement) {
		around.push(el);
	}
	return { element, around };
}

function drop(question: Question): void {
	const index = questions.indexOf(question);
	if (index !== -1) {
		questions.splice(index, 1);
		notify();
	}
}

/** Closes the question with a no. An action that's running can't be taken back, so then the answer is how it ends. */
export function withdraw(question: Question): void {
	drop(question);
	if (!question.busy) {
		question.answer(false);
	}
}

/** People said no. It does nothing while the action runs, since a no would be untrue by then. */
export function decline(question: Question): void {
	if (!question.busy) {
		withdraw(question);
	}
}

/** People said yes. The action runs once, and the question closes when it's done. */
export async function accept(question: Question): Promise<void> {
	if (question.busy) {
		return;
	}
	const { onConfirm, errorMessage } = question.options;
	if (onConfirm) {
		question.busy = true;
		question.failed = false;
		notify();
		try {
			await onConfirm();
		} catch (error) {
			if (process.env.NODE_ENV !== "production") {
				console.error("[confirmDialog] onConfirm failed:", error);
			}
			question.busy = false;
			question.failed = true;
			question.failures += 1;
			question.error = messageFor(errorMessage, error);
			if (questions.includes(question)) {
				notify();
			} else {
				// It was withdrawn as its action ran, so nobody can try again.
				question.answer(false);
			}
			return;
		}
		question.busy = false;
	}
	drop(question);
	question.answer(true);
}

/** A function that throws leaves the message to the Confirm Dialog's own words, so people still get one. */
function messageFor(message: ConfirmDialogOptions["errorMessage"], error: unknown): string {
	if (typeof message !== "function") {
		return message ?? "";
	}
	try {
		return message(error);
	} catch (error_) {
		if (process.env.NODE_ENV !== "production") {
			console.error("[confirmDialog] errorMessage failed:", error_);
		}
		return "";
	}
}

/** Plain JavaScript doesn't check that a required text is there. */
const isBlank = (text: string | undefined): boolean => !text?.trim();

/** Labels that don't say what happens. */
const VAGUE_LABEL = /^(yes|ok|okay)$/i;

function warnAbout({ title, confirmLabel }: ConfirmDialogOptions): void {
	if (isBlank(title)) {
		console.warn(
			'[confirmDialog] has no title: give it one that asks the question, like "Delete Atlas?".',
		);
	}
	if (isBlank(confirmLabel)) {
		console.warn('[confirmDialog] has no confirmLabel: name the action, like "Delete project".');
	} else if (VAGUE_LABEL.test(confirmLabel.trim())) {
		console.warn(
			`[confirmDialog] "${confirmLabel}" doesn't say what happens: name the action, like "Delete project".`,
		);
	}
}

/**
 * Asks a yes or no question in the Confirm Dialog in the page, and gives `true` once people say yes and
 * `onConfirm`, if any, is done. Everything else is `false`: a no, `Escape`, a question that's withdrawn,
 * a server, and a page with no Confirm Dialog. It never rejects, so `if (await confirmDialog({ … }))` is
 * safe as it is.
 */
export function confirmDialog(options: ConfirmDialogOptions): Promise<boolean> {
	if (typeof document === "undefined") {
		return Promise.resolve(false);
	}
	// Bundlers write `process.env.NODE_ENV` in, and a production build drops the warnings with it. A module
	// can't read `isDev` itself.
	if (process.env.NODE_ENV !== "production") {
		warnAbout(options);
		if (!hosts.size) {
			console.warn(
				"[confirmDialog] no Confirm Dialog is in the page, so nobody was asked and the answer is no: add one to your app's layout.",
			);
		}
	}
	const { signal } = options;
	if (!hosts.size || signal?.aborted) {
		return Promise.resolve(false);
	}
	return new Promise((resolve) => {
		const onAbort = () => withdraw(question);
		const question: Question = {
			options,
			asker: findAsker(),
			busy: false,
			failed: false,
			failures: 0,
			error: "",
			answer(yes) {
				signal?.removeEventListener("abort", onAbort);
				resolve(yes);
			},
		};
		signal?.addEventListener("abort", onAbort);
		// One asked while an action runs goes ahead of it, since the action may be waiting for the answer.
		// Behind it, each would wait for the other for good.
		const running = questions.findIndex(({ busy }) => busy);
		questions.splice(running === -1 ? questions.length : running, 0, question);
		notify();
	});
}
