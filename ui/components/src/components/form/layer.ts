// What the Form does in the page, with no framework in it: it reads which control people are in and
// what it would send, holds a second submit, and moves focus. It never changes a value. It tells the
// component what happened with an event on the `<form>`, since a module takes no callback of a
// component's.
import type { FormError } from "./types";

/** A submit is on its way, so the last one's summary goes. */
export const SENT_EVENT = "form-sent";
/** The app has answered the submit: its listener returned, and it isn't loading. */
export const ANSWERED_EVENT = "form-answered";
/** People have read the summary: focus left it, or they changed a control. */
export const READ_EVENT = "form-read";
/**
 * People left a control they changed, or changed one they're still in. A listener that checks the
 * control cancels the event, so one value is never checked twice in a visit.
 */
export const CHANGED_EVENT = "form-changed";
export interface FormChanged {
	name: string;
	left: boolean;
}
/** Controls have left the page. The detail lists their names. */
export const GONE_EVENT = "form-gone";
/** The form was reset, and no listener canceled it. */
export const CLEARED_EVENT = "form-cleared";

/**
 * How long a submit the browser sends itself holds off the next one, in milliseconds. The page that's
 * on its way gives no other sign, and a download never leaves this one.
 */
const NATIVE_LOCK = 1000;

/** The Form's summary, and not another component's part of that name, like the Stepper's. */
const SUMMARY = '[data-slot="summary"][role="group"]';

interface Visit {
	name: string;
	value: string;
	/** Whether people changed it since then. */
	changed: boolean;
	/** The form's last reset by then. A later one takes back what people changed. */
	reset?: Event;
}

interface FormState {
	stop: AbortController;
	/** Waits for the render that what just happened brings. */
	rendered: () => Promise<void>;
	/** A submit is on its way, so the next one is dropped. */
	locked: boolean;
	/** The Form moves focus itself, so people haven't left the control they're in. */
	moving: boolean;
	/** The control people are in, and what it held as they reached it, or last sent or reset the form. */
	visit?: Visit;
	/** The last reset, which a listener may still cancel. */
	reset?: Event;
}
const forms = new WeakMap<HTMLFormElement, FormState>();

/* What the page holds */

const nameOf = (control: Element) => control.getAttribute("name") ?? "";
const namedControls = (form: HTMLFormElement) =>
	(Array.from(form.elements) as Array<HTMLElement>).filter((element) => nameOf(element));
const namesIn = (form: HTMLFormElement) => new Set(namedControls(form).map(nameOf));
/** The controls these errors are about. */
export const namesOf = (errors: Array<FormError>): Array<string> =>
	errors.flatMap((error) => error.name || []);
const summaryOf = (form: HTMLFormElement) => form.querySelector<HTMLElement>(SUMMARY);

/** What the controls with this name would send, to tell a change from a visit. */
function valueOf(form: HTMLFormElement, name: string): string {
	const values = new FormData(form).getAll(name);
	// With no file chosen, there's still a nameless one, last modified right now.
	return JSON.stringify(
		values.map((value) =>
			typeof value === "string"
				? value
				: value.name && [value.name, value.size, value.lastModified],
		),
	);
}

/**
 * The name of the control an element belongs to: its own, or that of the nearest control around it,
 * since the part of a Select that takes focus isn't the part that has the name.
 */
function nameAt(form: HTMLFormElement, target: EventTarget | null): string | undefined {
	const controls = namedControls(form);
	let element = target as Element | null;
	while (element && element !== form) {
		const around = element;
		const names = new Set(controls.filter((control) => around.contains(control)).map(nameOf));
		if (names.size > 0) {
			// Around several names is a row or a section, which is no control.
			return names.size === 1 ? [...names][0] : undefined;
		}
		element = element.parentElement;
	}
	return undefined;
}

const canFocus = (element: HTMLElement) =>
	element.tabIndex >= 0 &&
	!element.matches(":disabled, [type=hidden]") &&
	!element.closest('[aria-hidden="true"], [inert]') &&
	element.checkVisibility({ visibilityProperty: true });

/**
 * The element people act on for this error: the picked radio, the control, or the part of it that
 * takes focus.
 */
function controlFor(
	form: HTMLFormElement,
	{ name, id }: Pick<FormError, "name" | "id">,
): HTMLElement | undefined {
	const named = namedControls(form).filter((control) => nameOf(control) === name);
	const picked = named.find((control) => control.matches("[type=radio]:checked"));
	const withId = id ? document.getElementById(id) : null;
	const found = [picked, withId, ...named].filter((element) => !!element);
	const direct = found.find(canFocus);
	if (direct) return direct;
	for (const start of found) {
		let element: HTMLElement | null = start;
		while (element && element !== form) {
			const inside = Array.from(element.querySelectorAll<HTMLElement>("*")).find(canFocus);
			if (inside) return inside;
			element = element.parentElement;
		}
	}
	return undefined;
}

/** The first of the controls with an error, in the page's order, whatever the errors' order is. */
const firstWrong = (form: HTMLFormElement, errors: Array<FormError>) =>
	errors
		.flatMap((error) => controlFor(form, error) ?? [])
		.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0];

/** Moves focus to a control, with its label or legend in sight, so people see the question too. */
function reach(control: HTMLElement): void {
	control.focus({ preventScroll: true });
	const legend = control.matches("[type=radio], [type=checkbox]")
		? control.closest("fieldset")?.querySelector("legend")
		: undefined;
	const label = legend ?? (control as HTMLInputElement).labels?.[0];
	label?.scrollIntoView({ block: "center", behavior: "instant" });
	// The control wins where the screen can't fit both, like the last radio of a long group.
	control.scrollIntoView({ block: "nearest", behavior: "instant" });
}

/** Moves focus to the summary, or to the first wrong control when there's none. */
export function focusProblem(form: HTMLFormElement, errors: Array<FormError>): void {
	const state = forms.get(form);
	if (!state) return;
	const summary = summaryOf(form);
	const control = summary ? undefined : firstWrong(form, errors);
	state.moving = true;
	if (summary) summary.focus();
	else if (control) reach(control);
	state.moving = false;
}

/**
 * Whether a page that arrives with errors can move focus to them, by the rules HTML has for
 * `autofocus`: never when something else has focus or the address points somewhere in the page, and
 * never in another site's frame.
 */
export function canTakeFocus(): boolean {
	const { activeElement, body } = document;
	if ((activeElement && activeElement !== body) || document.querySelector(":target")) return false;
	try {
		return window.top?.location.origin === location.origin;
	} catch {
		return false;
	}
}

/** What a developer should know about these errors: the ones whose control or `id` isn't there. */
export function warningsFor(form: HTMLFormElement, errors: Array<FormError>): Array<string> {
	const names = namesIn(form);
	return errors.flatMap(({ name, id }) => {
		if (!name) return [];
		if (!names.has(name)) {
			return `[IForm] has an error for "${name}", and no control with that name: check the name, or leave it out for an error about the whole form.`;
		}
		return document.getElementById(id ?? name)
			? []
			: `[IForm] has nothing with the id "${id ?? name}", so without a script the summary's link goes nowhere: give the control or its group that id, or the error the id it has.`;
	});
}

/* Submitting */

const isLoading = (form: HTMLFormElement) => form.hasAttribute("data-loading");

/** Whether a submit is still on its way. */
export const isHeld = (form: HTMLFormElement): boolean => forms.get(form)?.locked ?? false;

/** Holds the next submit, until the app's answer to this one. */
export function holdForm(form: HTMLFormElement): void {
	const state = forms.get(form);
	if (!state) return;
	state.locked = true;
	tell(form, state, SENT_EVENT);
}

/** Takes the app's answer to a submit, once it has one: its listener returned, and it isn't loading. */
export async function settleForm(form: HTMLFormElement): Promise<void> {
	const state = forms.get(form);
	if (!state) return;
	// The app's own state, then what the Form draws from it.
	await nextTask(state);
	await nextTask(state);
	if (!state.locked || isLoading(form) || state.stop.signal.aborted) return;
	state.locked = false;
	if (state.visit && !state.visit.changed) {
		// The app may have emptied it, like a password that's refused.
		restartVisit(form, state);
	}
	tell(form, state, ANSWERED_EVENT);
}

/* Checking */

function startVisit(form: HTMLFormElement, state: FormState, target: EventTarget | null): void {
	const name = nameAt(form, target);
	if (name === state.visit?.name) return;
	state.visit =
		name === undefined
			? undefined
			: { name, value: valueOf(form, name), changed: false, reset: state.reset };
}

function restartVisit(form: HTMLFormElement, { visit, reset }: FormState): void {
	if (!visit) return;
	visit.value = valueOf(form, visit.name);
	visit.changed = false;
	visit.reset = reset;
}

/** Whether the form was reset since this visit began, so there's nothing left of it to check. */
const isUndone = ({ reset }: FormState, visit: Visit) =>
	!!reset && reset !== visit.reset && !reset.defaultPrevented;

function leave(form: HTMLFormElement, state: FormState, visit: Visit): void {
	if (isUndone(state, visit)) return;
	const { name, value } = visit;
	if (state.visit?.name === name) {
		// They're back in it already, so it's one visit.
		state.visit.value = value;
		return;
	}
	if (state.locked || isLoading(form) || !namesIn(form).has(name)) return;
	if (valueOf(form, name) !== value) {
		tell(form, state, CHANGED_EVENT, { name, left: true } satisfies FormChanged);
	}
}

async function change(form: HTMLFormElement, state: FormState, target: EventTarget | null) {
	// A browser fires `change` as focus moves, and here it's the Form that moved it.
	if (state.moving) return;
	tell(form, state, READ_EVENT);
	const name = nameAt(form, target);
	if (name === undefined) return;
	// Its `change` can be the last thing that happens in a visit, so this keeps hold of the visit.
	const visit = state.visit?.name === name ? state.visit : undefined;
	if (visit) visit.changed = true;
	// The app's own state, and a control that draws its value from it, come first.
	await nextTask(state);
	if (state.stop.signal.aborted || (visit && isUndone(state, visit))) return;
	const value = valueOf(form, name);
	// Its `change`, right after an `input` that was checked already.
	if (visit?.value === value) return;
	const taken = tell(form, state, CHANGED_EVENT, { name, left: false } satisfies FormChanged);
	if (taken && visit) visit.value = value;
}

/** Clears the errors, and starts over in the control people are in, once it's back to its first value. */
async function clear(form: HTMLFormElement, state: FormState): Promise<void> {
	tell(form, state, CLEARED_EVENT);
	restartVisit(form, state);
	// And again after the control's own reset, then the app's state and what's drawn from it.
	await nextTask(state);
	await nextTask(state);
	if (state.visit && !state.visit.changed) restartVisit(form, state);
}

/* The page's events */

/** Sends the component an event, and says whether it acted on it. */
function tell(form: HTMLFormElement, state: FormState, type: string, detail?: unknown): boolean {
	return (
		!state.stop.signal.aborted &&
		form.isConnected &&
		!form.dispatchEvent(new CustomEvent(type, { cancelable: true, detail }))
	);
}

/** A task of its own, since React may still have to draw, and then the render it brings. */
async function nextTask(state: FormState): Promise<void> {
	await new Promise((done) => {
		setTimeout(done);
	});
	// Once the form has left the page, Angular has no render to wait for.
	if (!state.stop.signal.aborted) await state.rendered();
}

/** Follows everything people do in a form. `rendered` waits for the framework's next render. */
export function connectForm(form: HTMLFormElement, rendered: () => Promise<void>): void {
	const state: FormState = {
		stop: new AbortController(),
		rendered,
		locked: false,
		moving: false,
	};
	forms.set(form, state);
	const { signal } = state.stop;
	let pressed = false;
	let leftWhilePressed: Visit | undefined;

	// On the window, in the capture phase, so it runs before every other listener, Qwik's on the
	// document included, and a submit that's dropped is never heard.
	window.addEventListener(
		"submit",
		(event) => {
			if (event.target !== form) return;
			if (state.locked || isLoading(form)) {
				event.preventDefault();
				event.stopImmediatePropagation();
				return;
			}
			holdForm(form);
			// The submit checks every control, so people have to change this one again before it's checked.
			restartVisit(form, state);
			// Once every listener has had its say.
			setTimeout(() => {
				if (event.defaultPrevented) void settleForm(form);
				else setTimeout(() => (state.locked = false), NATIVE_LOCK);
			});
		},
		{ capture: true, signal },
	);

	form.addEventListener("focusin", (event) => startVisit(form, state, event.target), { signal });
	form.addEventListener(
		"focusout",
		(event) => {
			const next = event.relatedTarget as Node | null;
			const summary = summaryOf(form);
			if (summary?.contains(event.target as Node) && !summary.contains(next)) {
				tell(form, state, READ_EVENT);
			}
			const left = state.visit;
			// Going to another window isn't leaving the control.
			if (!left || (!next && !document.hasFocus()) || nameAt(form, next) === left.name) return;
			state.visit = undefined;
			if (state.moving) return;
			// An error that shows between a press and its release would move the button under the pointer.
			if (pressed) leftWhilePressed = left;
			else void nextTask(state).then(() => leave(form, state, left));
		},
		{ signal },
	);
	window.addEventListener("pointerdown", () => (pressed = true), { capture: true, signal });
	for (const type of ["pointerup", "pointercancel"]) {
		window.addEventListener(
			type,
			() => {
				pressed = false;
				// After the click, and the submit it may bring, which checks everything anyway.
				void nextTask(state).then(() => {
					const left = leftWhilePressed;
					leftWhilePressed = undefined;
					if (left) leave(form, state, left);
				});
			},
			{ capture: true, signal },
		);
	}
	for (const type of ["input", "change"]) {
		form.addEventListener(type, (event) => void change(form, state, event.target), { signal });
	}

	// Here, since Qwik runs a listener of the component's too late to stop the link.
	form.addEventListener(
		"click",
		(event) => {
			const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-name]");
			if (!link || !summaryOf(form)?.contains(link)) return;
			const name = link.dataset["name"];
			const id = link.getAttribute("href")?.slice(1);
			const control = controlFor(form, id === name ? { name } : { name, id });
			// Without a control, the link goes where its address says.
			if (!control) return;
			event.preventDefault();
			reach(control);
		},
		{ signal },
	);

	window.addEventListener(
		"reset",
		(event) => {
			if (event.target !== form) return;
			state.reset = event;
			// Once every listener has had its say.
			setTimeout(() => {
				if (!event.defaultPrevented) void clear(form, state);
			});
		},
		{ capture: true, signal },
	);

	let present = namesIn(form);
	const observer = new MutationObserver(() => {
		// A framework may take a control out and put it back, so this looks once it's done.
		void nextTask(state).then(() => {
			if (signal.aborted || !form.isConnected) return;
			const now = namesIn(form);
			const gone = [...present].filter((name) => !now.has(name));
			present = now;
			if (gone.length > 0) tell(form, state, GONE_EVENT, gone);
		});
	});
	observer.observe(form, { childList: true, subtree: true });
	signal.addEventListener("abort", () => observer.disconnect());

	// People can be in a control already, before the script runs.
	startVisit(form, state, document.activeElement);
}

export function disconnectForm(form: HTMLFormElement): void {
	forms.get(form)?.stop.abort();
	forms.delete(form);
}
