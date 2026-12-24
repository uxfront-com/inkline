/** Where the caret or the selection of a text field starts and ends. */
function selectionOf(input: HTMLInputElement): [start: number, end: number] {
	const { selectionStart, selectionEnd, value } = input;
	return [selectionStart ?? value.length, selectionEnd ?? value.length];
}

/** Writes the text of an `<input>` as the browser does, past the setter React puts on the element. */
export function writeValue(input: HTMLInputElement, value: string): void {
	Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
}

/** Puts the caret at a place in the code, or selects a part of it. */
export function select(input: HTMLInputElement, start: number, end = start): void {
	input.focus();
	input.setSelectionRange(start, end);
}

/**
 * Puts `text` in at the caret as one edit, with the two events a browser fires for it, since the
 * targets' pages share one clipboard. The browser's own paste is checked in every engine by hand.
 */
export function insert(input: HTMLInputElement, text: string, inputType = "insertFromPaste"): void {
	const init = { inputType, data: text, bubbles: true, composed: true };
	if (!input.dispatchEvent(new InputEvent("beforeinput", { ...init, cancelable: true }))) {
		return;
	}
	const [start, end] = selectionOf(input);
	writeValue(input, input.value.slice(0, start) + text + input.value.slice(end));
	input.setSelectionRange(start + text.length, start + text.length);
	input.dispatchEvent(new InputEvent("input", init));
}

/** Composes `text` in the field as a phone's keyboard does, one step for each of `steps`. */
export function compose(input: HTMLInputElement, steps: Array<string>): void {
	const [start, end] = selectionOf(input);
	const head = input.value.slice(0, start);
	const tail = input.value.slice(end);
	input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
	for (const data of steps) {
		const init = { inputType: "insertCompositionText", data, isComposing: true, bubbles: true };
		input.dispatchEvent(new InputEvent("beforeinput", init));
		writeValue(input, head + data + tail);
		input.setSelectionRange(start + data.length, start + data.length);
		input.dispatchEvent(new InputEvent("input", init));
	}
}

/** Ends a composition, with nothing left to change. */
export function endComposing(input: HTMLInputElement): void {
	input.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
}
