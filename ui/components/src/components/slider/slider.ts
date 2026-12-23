// What a Slider does in the page, with no framework in it. The browser moves the native inputs, and
// this adds four things: it keeps a range's thumbs apart, evens out `Left` and `Right`, puts the first
// values back when the form resets, and says once when a change has ended, with `COMMIT_EVENT` on the
// root. It writes only to the inputs, and fires the events a browser would, so the component's own
// bindings hear every value.
import { tidy } from "./value";

/** What `commit` reports. With one value, all three hold it. */
export interface SliderChange {
	value: number;
	start: number;
	end: number;
}

/** Tells the component a change has ended, with a `SliderChange` as its `detail`. */
export const COMMIT_EVENT = "slider-commit";

interface SliderState {
	controller: AbortController;
	/** The values the inputs hold, the lowest first, from before the change under way. */
	held: Array<number>;
	/** The input that has moved, until its `change`. */
	moved: HTMLInputElement | undefined;
	/** Whether a change has ended and the page hasn't had its say yet. */
	ending: boolean;
	/** Whether a reset is putting the first values back, which is no change of anyone's. */
	resetting: boolean;
}

const sliders = new WeakMap<HTMLElement, SliderState>();

const inputsOf = (root: HTMLElement) => [
	...root.querySelectorAll<HTMLInputElement>(':scope > [data-slot="control"]'),
];
const valuesOf = (root: HTMLElement) => inputsOf(root).map((input) => input.valueAsNumber);

const fire = (input: HTMLInputElement, type: "input" | "change") =>
	input.dispatchEvent(new Event(type, { bubbles: true }));

/** Sets the value the way the browser does, past the setter React puts on the element. */
function write(input: HTMLInputElement, value: number): void {
	// Only when it differs, since WebKit fires no `change` at the end of a drag a script wrote to.
	if (input.valueAsNumber === value) return;
	Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
		input,
		String(value),
	);
}

/** Stops the thumb that moved at the other one, less the gap. */
function keepApart(root: HTMLElement, moved: HTMLInputElement): void {
	const [low, high] = inputsOf(root);
	if (!low || !high) return;
	const gap = Number(root.dataset["minGap"]);
	if (moved === low) write(low, Math.min(low.valueAsNumber, tidy(high.valueAsNumber - gap)));
	else write(high, Math.max(high.valueAsNumber, tidy(low.valueAsNumber + gap)));
}

/**
 * Listens to the Slider, whose inputs start on `first`, until `disconnectSlider`. `answered` resolves
 * once the page has taken a change, capped it or left it.
 */
export function connectSlider(
	root: HTMLElement,
	first: Array<number>,
	answered: () => Promise<void>,
): void {
	const controller = new AbortController();
	const { signal } = controller;
	const state: SliderState = {
		controller,
		held: first,
		moved: undefined,
		ending: false,
		resetting: false,
	};
	sliders.set(root, state);

	// On the window, before any framework's own listener, Qwik's on the document included, so neither
	// the page nor its form ever sees thumbs that cross.
	window.addEventListener(
		"input",
		(event) => {
			const input = event.target as HTMLInputElement;
			if (state.resetting || !inputsOf(root).includes(input)) return;
			state.moved = input;
			keepApart(root, input);
		},
		{ signal, capture: true },
	);

	root.addEventListener(
		"change",
		(event) => {
			if (!inputsOf(root).includes(event.target as HTMLInputElement)) return;
			state.moved = undefined;
			if (state.ending) return;
			state.ending = true;
			// The keyboard's `change` comes in the same breath as its `input`, so the page gets to cap or
			// refuse the change first, and `commit` reports what it holds.
			void answered().then(() => {
				state.ending = false;
				if (signal.aborted) return;
				const before = state.held;
				const now = valuesOf(root);
				state.held = now;
				// A thumb held at the other one ends where it started, so there's nothing to save.
				if (now.every((value, index) => value === before[index])) return;
				const [start = 0, end = start] = now;
				const detail: SliderChange = { value: end, start, end };
				root.dispatchEvent(new CustomEvent(COMMIT_EVENT, { detail }));
			});
		},
		{ signal },
	);

	// WebKit leaves out the `change` of a drag that ended against the other thumb, so it's fired here
	// once people let go, anywhere on the page. The timeout lets the browser's own go first. Never on
	// `pointercancel`, which Chrome sends when a swipe turns into a scroll, before the change has ended.
	for (const type of ["pointerup", "touchend", "keyup"]) {
		window.addEventListener(
			type,
			() => {
				if (!state.moved) return;
				setTimeout(() => {
					if (state.moved && !signal.aborted) fire(state.moved, "change");
				});
			},
			{ signal },
		);
	}

	// Browsers disagree on these two keys: WebKit doesn't mirror them in right-to-left, and Firefox
	// lowers a vertical slider with `Right`. Every other key is the browser's own.
	root.addEventListener(
		"keydown",
		(event) => {
			if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
			if (event.ctrlKey || event.altKey || event.metaKey) return;
			const input = event.target as HTMLInputElement;
			const vertical = root.dataset["orientation"] === "vertical";
			const rtl = getComputedStyle(root).direction === "rtl";
			if ((!vertical && !rtl) || !inputsOf(root).includes(input)) return;
			event.preventDefault();
			const before = input.valueAsNumber;
			if ((event.key === "ArrowRight") === (vertical || !rtl)) input.stepUp();
			else input.stepDown();
			const after = input.valueAsNumber;
			if (after === before) return;
			// Written again past React's setter, which would take the new value as already seen.
			input.value = String(before);
			write(input, after);
			fire(input, "input");
			fire(input, "change");
		},
		{ signal },
	);

	// The form resets its inputs after this event, to values that aren't in the markup, so the first ones
	// go back once it has. On the window, since `form` can name one the Slider isn't in.
	window.addEventListener(
		"reset",
		(event) => {
			if (event.target !== inputsOf(root)[0]?.form) return;
			setTimeout(() => {
				if (event.defaultPrevented || signal.aborted) return;
				const inputs = inputsOf(root);
				state.resetting = true;
				// Both before either event, so the component never reads one old end and one new.
				for (const [index, input] of inputs.entries()) write(input, first[index] ?? 0);
				for (const input of inputs) fire(input, "input");
				state.resetting = false;
				state.moved = undefined;
			});
		},
		{ signal, capture: true },
	);
}

/** Shows the values the page holds, and compares the next change with them. */
export function holdSlider(root: HTMLElement, values: Array<number>): void {
	const state = sliders.get(root);
	for (const [index, input] of inputsOf(root).entries()) {
		const value = values[index];
		// Through React's setter, unlike `write`, or a later drag to the same place would look like no change.
		if (value !== undefined && input.valueAsNumber !== value) input.value = String(value);
	}
	if (state && !state.moved && !state.ending) state.held = values;
}

export function disconnectSlider(root: HTMLElement): void {
	sliders.get(root)?.controller.abort();
	sliders.delete(root);
}

/** Whether anything names the Slider: its label or ARIA for one value, and ARIA for a range. */
export function isNamed(root: HTMLElement): boolean {
	const [input] = inputsOf(root);
	const range = "range" in root.dataset;
	const named = range ? root : input;
	return (
		Boolean(named?.getAttribute("aria-label") || named?.getAttribute("aria-labelledby")) ||
		(!range && Array.from(input?.labels ?? []).some((label) => label.textContent?.trim()))
	);
}
