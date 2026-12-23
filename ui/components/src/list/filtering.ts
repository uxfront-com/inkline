// What a text field that narrows a list does in the page, with no framework in it: which keys move the
// highlight, which ones an input method took, when to say how many options are left, and keeping the
// highlighted option in view. The Combobox and the Command Palette share it.
import { announce } from "../announcer/announcer";

/** How far `PageUp` and `PageDown` move the highlight. */
const PAGE = 10;
/** How long typing pauses before the count is read, as in GOV.UK's accessible-autocomplete. */
const COUNT_PAUSE = 1400;
/** The `keyCode` of a key an input method took, which Safari sends after `isComposing` ends. */
const COMPOSING_KEY = 229;

/** The rows each key moves the highlight, down the list or, below zero, up it. */
const STEPS: Record<string, number> = {
	ArrowDown: 1,
	ArrowUp: -1,
	PageDown: PAGE,
	PageUp: -PAGE,
};

/** Whether an input method took the key, like the `Enter` that ends a word. */
export function isComposing(event: KeyboardEvent): boolean {
	return event.isComposing || event.keyCode === COMPOSING_KEY;
}

/** How many rows the key moves the highlight, below zero for up, and `0` for any other key. */
export function stepOf(event: KeyboardEvent): number {
	return STEPS[event.key] ?? 0;
}

/**
 * Announces `message()` once typing pauses, so it doesn't talk over what people type. It's worked out
 * then, and nothing is said for `undefined`. Returns what calls it off, for the next key.
 */
export function countSoon(element: Element, message: () => string | undefined): () => void {
	const timer = setTimeout(() => {
		const text = message();
		if (text) {
			announce(element, text);
		}
	}, COUNT_PAUSE);
	return () => clearTimeout(timer);
}

/** Scrolls the list just enough to show the highlighted option. */
export function showOption(option: Element | null | undefined): void {
	option?.scrollIntoView({ block: "nearest" });
}
