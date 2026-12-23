// A form's reset puts each radio back to its `checked` attribute, with no event of its own. Not every
// framework writes that attribute, and React moves it with the value. So for as long as a reset takes,
// what's on is each radio's default, and nothing changes. Then the root says so, and the component
// around it puts its first value back.

/** Fires on the group's root once its form has been reset. */
export const RESET_EVENT = "toggle-group:reset";

/** Says when the form `root`'s radios are in has been reset. Abort what it returns to stop. */
export function connectReset(root: HTMLElement): AbortController {
	const listening = new AbortController();
	// On the window, as the reset's capture starts, so it runs before any target's own listener, like
	// Svelte's on the document.
	window.addEventListener(
		"reset",
		(event) => {
			const radios = [...root.querySelectorAll<HTMLInputElement>("input[type=radio]")];
			const [first] = radios;
			if (!first || event.target !== first.form) return;
			const before = radios.map((radio) => ({
				radio,
				on: radio.checked,
				byDefault: radio.defaultChecked,
			}));
			for (const { radio, on } of before) radio.defaultChecked = on;
			// Writing a default can move the pick, so what's on is put back.
			for (const { radio, on } of before) radio.checked = on;
			// After the reset, and after the microtasks that follow a reset button's click.
			setTimeout(() => {
				for (const { radio, byDefault } of before) radio.defaultChecked = byDefault;
				for (const { radio, on } of before) radio.checked = on;
				// A cancelled reset leaves the group as it was.
				if (!event.defaultPrevented && !listening.signal.aborted) {
					root.dispatchEvent(new CustomEvent(RESET_EVENT));
				}
			});
		},
		{ capture: true, signal: listening.signal },
	);
	return listening;
}
