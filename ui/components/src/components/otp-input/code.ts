// What an OTP Input's field holds, with no framework in it: what a code is made of, what each edit
// leaves, and when a code is complete. `IOtpInputBase` hands it the root once it's mounted, and
// `IOtpInputControlBase` its `<input>`, as it starts and as the value changes.
//
// It reads the rules from the page: the length from the root's `data-length`, and the characters from
// the `<input>`'s `inputmode`. It handles no keys. The browser edits the text, and this cleans what
// that leaves, before the component or the app hears about it.
import type { OtpInputCharacters } from "./types.ts";

/** Fired on the root as people put in a code's last character, with the clean code as `detail`. */
export const COMPLETE_EVENT = "otp-input-complete";

/** What a code can hold. */
export interface CodeRules {
	length: number;
	characters: OtpInputCharacters;
}

/** A field's text, and its caret or selection. */
export interface FieldText {
	value: string;
	start: number;
	end: number;
}

const DIGIT = /\p{Nd}/u;

/** `٣` is 3 in Arabic, as `३` is in Hindi. Unicode keeps each script's digits together, from 0 to 9. */
function toAsciiDigit(digit: string): string {
	const code = digit.codePointAt(0) ?? 0;
	let zero = code;
	while (DIGIT.test(String.fromCodePoint(zero - 1))) {
		zero -= 1;
	}
	return String((code - zero) % 10);
}

/** What a code can hold of `text`: no spaces or dashes, digits as 0 to 9, and never more than fits. */
export function cleanCode(text: string, { length, characters }: CodeRules): string {
	return text
		.normalize("NFKC") // Full-width letters and digits, from Chinese and Japanese keyboards.
		.replaceAll(/\p{Nd}/gu, toAsciiDigit)
		.replace(characters === "digits" ? /[^0-9]/g : /[^0-9a-z]/gi, "")
		.slice(0, length);
}

/** What an edit leaves in the field, from the text `before` it and the `value` the browser made of it. */
export function editCode(
	before: FieldText | undefined,
	value: string,
	rules: CodeRules,
): FieldText {
	const cleaned = cleanCode(value, rules);
	const whole = { value: cleaned, start: cleaned.length, end: cleaned.length };
	if (!before) {
		return whole;
	}
	const head = before.value.slice(0, before.start);
	const tail = before.value.slice(before.end);
	// Something changed that wasn't at the caret, like a password manager setting it all.
	if (
		!value.startsWith(head) ||
		!value.endsWith(tail) ||
		value.length < head.length + tail.length
	) {
		return whole;
	}
	const added = cleanCode(value.slice(head.length, value.length - tail.length), rules);
	if (!added) {
		return before;
	}
	// A whole code replaces what's there, wherever the caret is.
	if (added.length === rules.length) {
		return { value: added, start: added.length, end: added.length };
	}
	const typedOver = added.length === 1 && before.start === before.end;
	const caret = Math.min(head.length + added.length, rules.length);
	return {
		value: (head + added + (typedOver ? tail.slice(1) : tail)).slice(0, rules.length),
		start: caret,
		end: caret,
	};
}

/** What's kept for each field between its events. */
interface Field {
	/** The code as of the last edit, or the last value the app set, so `complete` fires once for each. */
	last: string;
	/** The caret after the last edit. */
	caret: number | null;
	/** The field before an edit, since browsers only say what it holds after one. */
	before?: FieldText;
	/** The browser is between an edit's `beforeinput` and its `input`. */
	editing: boolean;
	composing: boolean;
	/** What the last edits left, until the app's value has caught up with them. */
	sent: Set<string>;
	controller: AbortController;
}

const fields = new WeakMap<Element, Field>();

/** The `<input>`s whose `input` event is this module's own. */
const announcing = new WeakSet<HTMLInputElement>();

const rootOf = (input: HTMLInputElement) => input.closest<HTMLElement>("[data-length]");

function rulesOf(input: HTMLInputElement): CodeRules {
	return {
		length: Number(rootOf(input)?.dataset.length),
		characters: input.inputMode === "numeric" ? "digits" : "letters-and-digits",
	};
}

const textOf = (input: HTMLInputElement): FieldText => ({
	value: input.value,
	start: input.selectionStart ?? input.value.length,
	end: input.selectionEnd ?? input.value.length,
});

/** Writes `text` to the field when it differs, since a value set from a script empties its undo history. */
function write(input: HTMLInputElement, text: FieldText): void {
	if (input.value === text.value) {
		return;
	}
	// React follows an input's value through a setter of its own, and hears nothing set through that one.
	Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
		input,
		text.value,
	);
	if (input === input.ownerDocument.activeElement) {
		input.setSelectionRange(text.start, text.end);
	}
}

/** Tells the component and the app what the field holds, with an `input` event. */
function announceInput(input: HTMLInputElement, inputType = ""): void {
	// Vue sets this while a keyboard composes, and skips each `input` until that ends, so a code that's
	// complete by then would leave its value behind.
	(input as { composing?: boolean }).composing = false;
	announcing.add(input);
	input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType }));
	announcing.delete(input);
}

/** Leaves `text` in the field after an edit, tells the app, and says when it makes a new code. */
function finish(
	root: HTMLElement,
	input: HTMLInputElement,
	field: Field,
	event: Event,
	text: FieldText,
): void {
	const completes = text.value !== field.last && text.value.length === rulesOf(input).length;
	const cleaned = text.value !== input.value;
	field.last = text.value;
	field.sent.add(text.value);
	write(input, text);
	field.caret = input.selectionStart;
	if (cleaned || completes) {
		// The browser's own event goes no further, so listeners hear the clean code, and the value is up
		// to date before the code is complete.
		if (event.type === "input") {
			event.stopImmediatePropagation();
		}
		announceInput(input, (event as InputEvent).inputType);
	}
	if (completes) {
		root.dispatchEvent(new CustomEvent(COMPLETE_EVENT, { detail: text.value }));
	}
}

/** Follows the field in an OTP Input's root, once it's mounted. */
export function connectCode(root: HTMLElement): void {
	disconnectCode(root);
	const input = root.querySelector<HTMLInputElement>('input[data-slot="control"]');
	const controller = new AbortController();
	const field: Field = {
		last: input ? cleanCode(input.value, rulesOf(input)) : "",
		caret: null,
		editing: false,
		composing: false,
		sent: new Set(),
		controller,
	};
	fields.set(root, field);
	// On the window, on the way down, so these run before any listener in the page. Qwik hears every
	// event from the document, so on the root they'd run after an app had read what's still to clean.
	const page = root.ownerDocument.defaultView ?? window;
	const options = { capture: true, signal: controller.signal };
	/** The `<input>` an event is for, when it's in this root. A shadow root hides it from `target`. */
	const inputOf = (event: Event) => {
		const path = event.composedPath();
		return path.includes(root) ? (path[0] as HTMLInputElement) : null;
	};

	page.addEventListener(
		"beforeinput",
		(event) => {
			const target = inputOf(event);
			if (!target || event.isComposing) {
				return;
			}
			const before = textOf(target);
			field.before = before;
			field.last = before.value;
			field.editing = true;
			// An app that cancels the edit leaves it with no `input`.
			setTimeout(() => (field.editing = false));
			const { inputType, data } = event;
			if (inputType !== "insertText" || !data) {
				return;
			}
			const rules = rulesOf(target);
			const typed = cleanCode(data, rules);
			const caretOnly = before.start === before.end;
			// Nothing goes in, so the field and its undo history stay as they are.
			if (!typed || (typed.length === 1 && caretOnly && before.start >= rules.length)) {
				event.preventDefault();
				return;
			}
			// Typing before a character replaces it. Selecting it first lets the browser do that itself, so
			// people can undo it. WebKit ignores the selection here, so `editCode` does it again.
			if (typed.length === 1 && caretOnly && before.start < before.value.length) {
				target.setSelectionRange(before.start, before.start + 1);
			}
		},
		options,
	);
	page.addEventListener(
		"compositionstart",
		(event) => {
			const target = inputOf(event);
			if (!target) {
				return;
			}
			field.composing = true;
			field.before = textOf(target);
		},
		options,
	);
	page.addEventListener(
		"input",
		(event) => {
			const target = inputOf(event);
			if (!target || announcing.has(target)) {
				return;
			}
			field.editing = false;
			const { inputType, isComposing } = event;
			const rules = rulesOf(target);
			if (isComposing) {
				// Some phone keyboards compose every word, so a code can be complete before that ends. Changing
				// the text halfway would break it, so anything to clean waits for the end.
				if (target.value === cleanCode(target.value, rules)) {
					finish(root, target, field, event, textOf(target));
				}
				return;
			}
			const before = inputType?.startsWith("insert") ? field.before : undefined;
			field.before = undefined;
			// Deleting leaves the caret where the browser put it.
			const deleted = !before && target.value === cleanCode(target.value, rules);
			finish(
				root,
				target,
				field,
				event,
				deleted ? textOf(target) : editCode(before, target.value, rules),
			);
		},
		options,
	);
	page.addEventListener(
		"compositionend",
		(event) => {
			const target = inputOf(event);
			if (!target) {
				return;
			}
			const { before } = field;
			field.composing = false;
			field.before = undefined;
			finish(root, target, field, event, editCode(before, target.value, rulesOf(target)));
		},
		options,
	);
}

/** Stops following an OTP Input's field. */
export function disconnectCode(root: HTMLElement): void {
	fields.get(root)?.controller.abort();
	fields.delete(root);
}

/**
 * Cleans a code that nobody has just typed, and tells the app when that isn't the `value` it has.
 *
 * It runs with what's in the field as the script starts, since people can put a code in before it
 * does, and with each value the app has after that. Neither completes a code: as people go back to a
 * page, the browser can put back one they've used, and it looks the same as one they've just typed.
 */
export function settleCode(input: HTMLInputElement, value: string, text = value): void {
	const root = rootOf(input);
	const field = root ? fields.get(root) : undefined;
	if (!root || field?.composing || field?.editing) {
		return;
	}
	// The app's value is what people have just typed. In Qwik it can lag, and more is in the field by now.
	if (field?.sent.has(text)) {
		if (text === field.last) {
			field.sent.clear();
		}
		return;
	}
	const code = cleanCode(text, rulesOf(input));
	// The app made something else of the last edit, like capitals, so the caret goes back to its place.
	const caret = field && code.length === field.last.length ? field.caret : null;
	if (field) {
		field.last = code;
		field.sent.clear();
	}
	write(input, { value: code, start: caret ?? code.length, end: caret ?? code.length });
	if (caret !== null && input === input.ownerDocument.activeElement) {
		// The framework may have written it first, which leaves the caret at the end.
		input.setSelectionRange(caret, caret);
	}
	if (code !== value) {
		announceInput(input);
	}
}
