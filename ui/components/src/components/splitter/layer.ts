import { askOf } from "./state";
// What a Splitter does in the page, with no framework in it: the pointer, the keys, the press that shows
// the two buttons, and focus. It changes nothing the component draws, and asks for a change with an event
// on the root. Each event stays on its own root, so one Splitter never hears one inside it.
import type { Ask } from "./state.ts";

/** People ask for a change, with an `Ask` as its `detail`. */
export const ASKED = "splitter-asked";
/** That change is over: a drag, a press or one step of a key. */
export const ENDED = "splitter-ended";
/** The two buttons should show, or go, with a boolean as its `detail`. */
export const PRESSED = "splitter-pressed";

/** How far a press can wander, in pixels, and still be a press. */
const SLOP = 4;

interface Drag {
	id: number;
	/** Where the pointer went down, along the handle's way. */
	at: number;
	/** Where the handle was then, in percent. */
	from: number;
	/** The room both panels share, in pixels. */
	room: number;
	moving: boolean;
}

const find = <T extends HTMLElement>(root: HTMLElement, part: string) =>
	root.querySelector<T>(`:scope > [data-slot="panels"] > ${part}`);
const inputOf = (root: HTMLElement) =>
	find<HTMLInputElement>(root, '[data-slot="handle"] > [data-slot="control"]');
const isVertical = (root: HTMLElement) => root.dataset["orientation"] === "vertical";
const isRtl = (root: HTMLElement) => getComputedStyle(root).direction === "rtl";
const lengthOf = (root: HTMLElement, element: Element) =>
	element.getBoundingClientRect()[isVertical(root) ? "height" : "width"];

/** Where the handle is, in percent, from what the component wrote on the root. */
function placeOf(root: HTMLElement): number {
	const { folded } = root.dataset;
	if (folded) return folded === "start" ? 0 : 100;
	return Number(root.style.getPropertyValue("--splitter--start"));
}

const tell = (root: HTMLElement, type: string, detail?: Ask | boolean) =>
	root.dispatchEvent(new CustomEvent(type, { detail }));
/** A change that's over as soon as it's asked for. */
function change(root: HTMLElement, ask: Ask): void {
	tell(root, ASKED, ask);
	tell(root, ENDED);
}

/** Assistive technology moved the input itself, by this much, since the keys never get that far. */
export function nudge(root: HTMLElement | undefined, by: number): void {
	if (root && by !== 0) change(root, { kind: "nudge", by });
}

/** Shows the size the page holds, once it has taken a change, capped it or refused it. */
export function holdInput(root: HTMLElement, shown: number): void {
	const input = inputOf(root);
	if (input && input.valueAsNumber !== shown) input.value = String(shown);
}

/** Whether nothing gives a vertical one a height, so nobody sees what's in it. */
export function hasNoHeight(root: HTMLElement): boolean {
	const { width, height } = root.getBoundingClientRect();
	return isVertical(root) && width > 0 && height === 0;
}

/** Listens to the handle until `signal` aborts. */
export function connectSplitter(root: HTMLElement, signal: AbortSignal): void {
	const handle = find(root, '[data-slot="handle"]');
	const panels = handle?.parentElement;
	if (!handle || !panels) return;
	let drag: Drag | undefined;
	const along = (event: PointerEvent) => (isVertical(root) ? event.clientY : event.clientX);
	const focusInput = () => inputOf(root)?.focus({ preventScroll: true });

	handle.addEventListener(
		"pointerdown",
		(event) => {
			if (event.button !== 0 || drag) return;
			// The press would select text and take focus from the input, which the keys need.
			event.preventDefault();
			focusInput();
			if ((event.target as Element).closest("button")) return;
			// Every move of this pointer comes here from now on, over a frame and outside the window too.
			handle.setPointerCapture(event.pointerId);
			drag = {
				id: event.pointerId,
				at: along(event),
				from: placeOf(root),
				room: lengthOf(root, panels) - lengthOf(root, handle),
				moving: false,
			};
		},
		{ signal },
	);
	// The mouse event that comes after it starts a selection in some browsers.
	handle.addEventListener("mousedown", (event) => event.preventDefault(), { signal });
	handle.addEventListener(
		"pointermove",
		(event) => {
			if (event.pointerId !== drag?.id || drag.room <= 0) return;
			const by = (along(event) - drag.at) * (!isVertical(root) && isRtl(root) ? -1 : 1);
			if (!drag.moving && Math.abs(by) < SLOP) return;
			if (!drag.moving) tell(root, PRESSED, false);
			drag.moving = true;
			tell(root, ASKED, { kind: "drag", to: drag.from + (by / drag.room) * 100 });
		},
		{ signal },
	);
	// People let go, or the browser took the pointer away, like for an alert.
	for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
		handle.addEventListener(
			type,
			(event) => {
				if (event.pointerId !== drag?.id) return;
				const { moving } = drag;
				drag = undefined;
				if (moving) tell(root, ENDED);
				else if (type === "pointerup") tell(root, PRESSED, true);
			},
			{ signal },
		);
	}

	handle.addEventListener(
		"click",
		(event) => {
			const slot = (event.target as Element).closest("button")?.dataset["slot"];
			if (slot) {
				change(root, { kind: "step", steps: slot === "increase" ? 1 : -1 });
			} else if (event.detail === 0) {
				// A screen reader or a voice command clicks with no pointer.
				focusInput();
				tell(root, PRESSED, true);
			}
		},
		{ signal },
	);
	handle.addEventListener(
		"focusout",
		(event) => {
			if (!handle.contains(event.relatedTarget as Node | null)) tell(root, PRESSED, false);
		},
		{ signal },
	);

	handle.addEventListener(
		"keydown",
		(event) => {
			if (event.target !== inputOf(root)) return;
			const modified = event.ctrlKey || event.metaKey || event.altKey || event.shiftKey;
			if (event.key === "Enter") {
				// In a form, the browser would send it, with a modifier too.
				event.preventDefault();
				if (!modified && !event.repeat) change(root, { kind: "fold" });
				return;
			}
			if (modified) return;
			// With no buttons to hide, `Escape` is the page's, like for the Dialog around it.
			if (event.key === "Escape" && handle.querySelector("button")) {
				event.preventDefault();
				tell(root, PRESSED, false);
				return;
			}
			const asked = askOf(event.key, event.repeat, isVertical(root), isRtl(root));
			if (!asked) return;
			event.preventDefault();
			change(root, asked);
		},
		{ signal },
	);

	// It hears of a fold before the browser draws it, while the page still knows that focus was in the
	// panel. Stacked panels stay, and the input can't take focus there, so focus stays too.
	const folds = new MutationObserver(() => {
		const side = root.dataset["folded"];
		const active = (root.getRootNode() as Document | ShadowRoot).activeElement;
		if (side && find(root, `[data-slot="${side}"]`)?.contains(active)) focusInput();
	});
	folds.observe(root, { attributeFilter: ["data-folded"] });
	signal.addEventListener("abort", () => folds.disconnect());
}
