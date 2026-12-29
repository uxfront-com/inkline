// What a group with one on does to its native radios, with no framework in it.

/** Fires on the group's root once its form has been reset. */
export const RESET_EVENT = "toggle-group:reset";

/** The name the radios have while their form resets, so they can't switch off any others. */
const APART = "toggle-group:apart";

function radiosIn(root: HTMLElement): Array<HTMLInputElement> {
	return [...root.querySelectorAll<HTMLInputElement>("input[type=radio]")];
}

/** Turns the radio with `value` on and the others off. A page can refuse a pick the browser has shown. */
export function show(root: HTMLElement, value: string): void {
	for (const radio of radiosIn(root)) radio.checked = radio.value === value;
}

/**
 * Says when the form `root`'s radios are in has been reset. Abort what it returns to stop.
 *
 * A reset puts each radio back to its `checked` attribute, with no event of its own. Not every framework
 * writes that attribute, React moves it with the value, and Svelte empties the value. So the radios
 * leave their form for as long as a reset takes, and nothing changes. Then the root says so, and the
 * component around it puts its first value back.
 */
export function connectReset(root: HTMLElement): AbortController {
	const listening = new AbortController();
	// On the window, as the reset's capture starts, so it runs before any target's own listener, like
	// Svelte's on the document.
	window.addEventListener(
		"reset",
		(event) => {
			const radios = radiosIn(root);
			const [first] = radios;
			if (!first || event.target !== first.form) return;
			const { name } = first;
			for (const radio of radios) radio.name = `${APART}:${name}`;
			// A `form` that names no form leaves a control with none.
			for (const radio of radios) radio.setAttribute("form", "");
			// After the reset, and after the timeout Svelte sets while the event is sent, in which it empties
			// the radios it finds in the form. The second timeout always ends after Svelte's.
			setTimeout(() =>
				setTimeout(() => {
					for (const radio of radios) radio.removeAttribute("form");
					for (const radio of radios) radio.name = name;
					// A cancelled reset leaves the group as it was.
					if (!event.defaultPrevented && !listening.signal.aborted) {
						root.dispatchEvent(new CustomEvent(RESET_EVENT));
					}
				}),
			);
		},
		{ capture: true, signal: listening.signal },
	);
	return listening;
}
