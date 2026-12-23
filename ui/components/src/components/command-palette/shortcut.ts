// The keyboard shortcut that opens the palette from anywhere on the page: how `openShortcut` reads, and
// which keys it stands for.

interface Shortcut {
	key: string;
	ctrl: boolean;
	meta: boolean;
	alt: boolean;
	shift: boolean;
}

const MODIFIERS = new Set(["mod", "ctrl", "meta", "alt", "shift"]);

/** `mod` stands for ⌘ on Apple devices, and for Ctrl everywhere else. */
const onApple = () => /Mac|iP/.test(navigator.platform);

/**
 * Reads a shortcut like `mod+k` or `mod+shift+p`. It's `undefined` for one with no Ctrl, ⌘ or Alt,
 * since a single letter gets in the way of typing, of speech input, whose words arrive as letters, and
 * of a screen reader's own keys.
 */
export function parseShortcut(shortcut: string): Shortcut | undefined {
	// A last + is the key itself, as in `mod++`.
	const parts = shortcut.toLowerCase().split(/\+(?!$)/);
	const key = parts.pop();
	const has = (name: string) => parts.includes(name);
	if (
		!key ||
		!parts.every((part) => MODIFIERS.has(part)) ||
		!parts.some((part) => part !== "shift")
	) {
		return undefined;
	}
	const apple = onApple();
	return {
		key,
		ctrl: has("ctrl") || (has("mod") && !apple),
		meta: has("meta") || (has("mod") && apple),
		alt: has("alt"),
		shift: has("shift"),
	};
}

/** Whether `event` presses `shortcut`. */
export function pressesShortcut(event: KeyboardEvent, shortcut: string): boolean {
	const wanted = parseShortcut(shortcut);
	// Browsers fill in a form with a `keydown` that has no key.
	if (!wanted || !event.key) return false;
	const key = event.key.toLowerCase();
	// On a Cyrillic or a Greek keyboard, or with ⌥ on a Mac, the key types something else, so the
	// physical key counts. On another Latin layout, like Dvorak, the letter does.
	const physical =
		!/^[a-z0-9]$/.test(key) &&
		[`key${wanted.key}`, `digit${wanted.key}`].includes(event.code.toLowerCase());
	return (
		(key === wanted.key || physical) &&
		event.ctrlKey === wanted.ctrl &&
		event.metaKey === wanted.meta &&
		event.altKey === wanted.alt &&
		event.shiftKey === wanted.shift
	);
}
