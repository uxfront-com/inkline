// In a file of its own, since Unframework refuses a helper function inside a component's file.

/** How long a slow view takes to draw, longer than people wait between two presses. */
const DRAW_MS = 200;

/** Gives back `text`, and holds the page up first, as a view that takes long to draw does. */
export function slowly(text: string): string {
	const end = performance.now() + DRAW_MS;
	while (performance.now() < end) {
		// Busy, as a render is.
	}
	return text;
}
