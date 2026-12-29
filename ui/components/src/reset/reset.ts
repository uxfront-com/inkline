// Puts a native control back to its first value when its form resets, and tells the component around it,
// which writes that value to its model. A browser puts back what the markup said, and fires no event a
// framework hears.

/** Fired on the control once its form has reset, and it holds its first value again. */
export const FORM_RESET_EVENT = "form-was-reset";

/**
 * Follows the control's form until `signal` aborts. `first` is the text it had when it was mounted, or
 * for a checkbox, a switch and a radio, whether it was on.
 */
export function followReset(
	control: HTMLInputElement,
	first: string | boolean,
	signal: AbortSignal,
): void {
	const read = () => (typeof first === "string" ? control.defaultValue : control.defaultChecked);
	const setDefault = (to: string | boolean) => {
		if (typeof to === "string") {
			control.defaultValue = to;
		} else {
			control.defaultChecked = to;
		}
	};
	// On the window, as the reset's capture starts, so it runs before any target's own listener, like
	// Svelte's on the document.
	window.addEventListener(
		"reset",
		(event) => {
			if (event.target !== control.form) {
				return;
			}
			// The browser resets the control to its default after this event, and Svelte reads that default.
			// For as long as the reset takes, it's the first value, so both put that one back.
			const previous = read();
			setDefault(first);
			// After the reset, and after the timeout Svelte sets while the event is sent. The second timeout
			// always ends after Svelte's.
			setTimeout(() =>
				setTimeout(() => {
					// A cancelled reset leaves the control as it was.
					const reset = !event.defaultPrevented && !signal.aborted;
					if (reset) {
						// A plain assignment, which React hears of, so it doesn't take the next edit for no change.
						if (typeof first === "string") {
							control.value = first;
						} else {
							control.checked = first;
						}
					}
					// Only now that the control has a value of its own, or a radio's default would switch off
					// the one that was just put back.
					setDefault(previous);
					if (reset) {
						control.dispatchEvent(new CustomEvent(FORM_RESET_EVENT));
					}
				}),
			);
		},
		{ capture: true, signal },
	);
}
