/**
 * What the Color Picker does in the page, with no framework in it: the square's presses, drags and
 * keys, the keys of the two tracks, the swatches and the eyedropper, and what the form reads. It tells
 * the components with events, since a listener holds their logic.
 */
import type { ColorParts } from "./types.ts";

/** Asks the panel to take some parts of a color, a `Partial<ColorParts>`. */
export const MOVED = "colorpickermoved";
/** Tells the panel a press, a drag or a key has ended. */
export const ENDED = "colorpickerended";
/** Tells the panel people picked a whole color, a `PickedColor`. */
export const PICKED = "colorpickerpicked";
/** Tells the panel to draw its color again, once a form's reset has moved its tracks. */
export const REDRAW = "colorpickerredraw";
/** Tells the panel to start again from a color, as after a reset. */
export const RESTART = "colorpickerrestart";
/** Tells the field a change in its panel has ended, a `SettledColor`. It bubbles there. */
export const SETTLED = "colorpickersettled";
/** Tells a component its page set another color. */
export const CHANGED = "colorpickerchanged";
/** Tells the field its form was reset. */
export const RESET = "colorpickerreset";

export interface PickedColor {
	color: string;
	/** Focus stays on the eyedropper's button, so people have to be told what they picked. */
	announced: boolean;
}

export interface SettledColor {
	color: string;
	/** Whether the change ended somewhere else than it started. */
	isNew: boolean;
}

const HUE_MAX = 360;
const MAX = 100;

const clamp = (value: number, max = MAX) => Math.min(max, Math.max(0, value));
const hasModifier = (event: KeyboardEvent) => event.ctrlKey || event.altKey || event.metaKey;

/** Reaches the listener that holds a component's logic. */
export const tell = (root: HTMLElement, type: string, detail?: unknown) =>
	root.dispatchEvent(new CustomEvent(type, { detail }));

export const tellField = (panel: HTMLElement, detail: SettledColor) =>
	panel.dispatchEvent(new CustomEvent(SETTLED, { detail, bubbles: true }));

export function tellPanel(root: HTMLElement, type: string, detail?: unknown): void {
	const panel = root.querySelector<HTMLElement>('[data-slot="panel"]');
	if (panel) {
		tell(panel, type, detail);
	}
}

// The panel.

const TRACKS = '[data-slot="hue"], [data-slot="opacity"]';
type Track = "hue" | "opacity";
const trackOf = (target: EventTarget | null) =>
	(target as Element | null)?.closest<HTMLElement>(TRACKS)?.dataset["slot"] as Track | undefined;

// TypeScript doesn't know it yet, and only some browsers have it.
interface EyeDropperWindow {
	EyeDropper?: new () => {
		open(options: { signal: AbortSignal }): Promise<{ sRGBHex: string }>;
	};
}
export const canUseEyedropper = () => "EyeDropper" in window;

/** Listens to the panel until `signal` aborts. */
export function connectPanel(root: HTMLElement, signal: AbortSignal): void {
	connectTracks(root, signal);
	connectSquare(root, signal);
	root.addEventListener(
		"click",
		(event) => {
			const button = (event.target as Element).closest<HTMLElement>(
				'[data-slot="swatch"], [data-slot="eyedropper"]',
			);
			if (button?.dataset["slot"] === "swatch") {
				const picked: PickedColor = { color: button.dataset["color"] ?? "", announced: false };
				tell(root, PICKED, picked);
			} else if (button) {
				void pickFromScreen(root, signal);
			}
		},
		{ signal },
	);
}

async function pickFromScreen(root: HTMLElement, signal: AbortSignal) {
	const { EyeDropper } = window as EyeDropperWindow;
	if (!EyeDropper) {
		return;
	}
	// People can call it off with `Escape`, which rejects, and nothing changes.
	const picked = await new EyeDropper().open({ signal }).catch(() => undefined);
	if (picked) {
		tell(root, PICKED, { color: picked.sRGBHex, announced: true } satisfies PickedColor);
	}
}

/** Where each key takes a track. Browsers disagree on these six, so the thumb goes where the key points. */
function trackMove(key: string, track: Track, at: number): number | undefined {
	const max = track === "hue" ? HUE_MAX : MAX;
	// The hue runs from 0 at the top, and the opacity from 0 at the bottom.
	const up = track === "hue" ? -1 : 1;
	return new Map([
		["ArrowUp", at + up],
		["ArrowDown", at - up],
		["PageUp", at + (up * max) / 10],
		["PageDown", at - (up * max) / 10],
		["Home", 0],
		["End", max],
	]).get(key);
}

function connectTracks(root: HTMLElement, signal: AbortSignal): void {
	// Each Slider puts its own rounded first value back a moment after its form resets, which nobody did.
	// The second timeout ends after the Slider's, whichever of the two listened first.
	let resetting = false;
	window.addEventListener(
		"reset",
		(event) => {
			const form = root.querySelector<HTMLInputElement>('[data-slot="hue"] input')?.form;
			if (event.target !== form) {
				return;
			}
			resetting = true;
			setTimeout(() =>
				setTimeout(() => {
					resetting = false;
					if (!signal.aborted) {
						tell(root, REDRAW);
					}
				}),
			);
		},
		{ signal, capture: true },
	);
	// What a key, a drag or a screen reader's gesture did to any of the native ranges.
	root.addEventListener(
		"input",
		(event) => {
			const input = event.target as HTMLInputElement;
			const channel = input.dataset["channel"] ?? trackOf(input);
			if (channel && !resetting) {
				tell(root, MOVED, { [channel]: input.valueAsNumber });
			}
		},
		{ signal },
	);
	root.addEventListener(
		"change",
		() => {
			if (!resetting) {
				tell(root, ENDED);
			}
		},
		{ signal },
	);
	// The Slider has already evened out Left and Right, so those come as its own `input`.
	root.addEventListener(
		"keydown",
		(event) => {
			const track = trackOf(event.target);
			if (!track || hasModifier(event)) {
				return;
			}
			const to = trackMove(event.key, track, (event.target as HTMLInputElement).valueAsNumber);
			if (to === undefined) {
				return;
			}
			event.preventDefault();
			tell(root, MOVED, { [track]: clamp(to, track === "hue" ? HUE_MAX : MAX) });
			tell(root, ENDED);
		},
		{ signal },
	);
}

type SquareChannel = "saturation" | "brightness";

/** Left and Right are the saturation and Up and Down the brightness, from either slider. */
function squareMove({ key, shiftKey }: KeyboardEvent): [SquareChannel, by: number] | undefined {
	const step = shiftKey ? 10 : 1;
	return new Map<string, [SquareChannel, number]>([
		["ArrowLeft", ["saturation", -step]],
		["ArrowRight", ["saturation", step]],
		["ArrowDown", ["brightness", -step]],
		["ArrowUp", ["brightness", step]],
		["PageDown", ["brightness", -10]],
		["PageUp", ["brightness", 10]],
		["Home", ["saturation", -MAX]],
		["End", ["saturation", MAX]],
	]).get(key);
}

function connectSquare(root: HTMLElement, signal: AbortSignal): void {
	const square = root.querySelector<HTMLElement>('[data-slot="square"]');
	const [saturation, brightness] = square?.querySelectorAll("input") ?? [];
	if (!square || !saturation || !brightness) {
		return;
	}
	/** The pointer that's dragging the thumb. A second finger does nothing. */
	let dragging: number | undefined;

	const toPoint = ({ clientX, clientY }: PointerEvent) => {
		const box = square.getBoundingClientRect();
		const parts: Partial<ColorParts> = {
			saturation: clamp(((clientX - box.left) / box.width) * MAX),
			brightness: clamp(MAX - ((clientY - box.top) / box.height) * MAX),
		};
		tell(root, MOVED, parts);
	};
	square.addEventListener(
		"pointerdown",
		(event) => {
			// The input's own state, so a <fieldset disabled> around it counts too.
			if (event.button !== 0 || dragging !== undefined || saturation.matches(":disabled")) {
				return;
			}
			// The press would select text, and take focus off the slider that's about to get it.
			event.preventDefault();
			dragging = event.pointerId;
			// A drag goes on past the edge.
			square.setPointerCapture(dragging);
			saturation.focus({ preventScroll: true });
			toPoint(event);
		},
		{ signal },
	);
	square.addEventListener(
		"pointermove",
		(event) => {
			if (event.pointerId === dragging) {
				toPoint(event);
			}
		},
		{ signal },
	);
	for (const type of ["pointerup", "pointercancel"] as const) {
		square.addEventListener(
			type,
			(event) => {
				if (event.pointerId === dragging) {
					dragging = undefined;
					tell(root, ENDED);
				}
			},
			{ signal },
		);
	}
	square.addEventListener(
		"keydown",
		(event) => {
			const move = squareMove(event);
			if (!move || hasModifier(event)) {
				return;
			}
			event.preventDefault();
			const [channel, by] = move;
			const input = channel === "saturation" ? saturation : brightness;
			// From the whole number the slider says, so each press is one step of it.
			tell(root, MOVED, { [channel]: clamp(input.valueAsNumber + by) });
			tell(root, ENDED);
			input.focus();
		},
		{ signal },
	);
}

// The field.

const controlIn = (root: HTMLElement) =>
	root.querySelector<HTMLInputElement>('input[data-slot="control"][type="text"]');

/** The text in the field, or nothing for an event on another input. */
export const textFrom = (root: HTMLElement, target: EventTarget | null) =>
	target && target === controlIn(root) ? (target as HTMLInputElement).value : undefined;

/** Whether a `<label>` names the field. */
export const hasLabel = (root: HTMLElement) => !!controlIn(root)?.labels?.length;

/** Before any text goes in, since a color field turns any other text into black. */
export function toTextField(root: HTMLElement): void {
	const control = root.querySelector<HTMLInputElement>('input[data-slot="control"]');
	if (control) {
		control.type = "text";
	}
}

/** Puts the error and the color where the form reads them. `Enter` submits before a framework draws. */
export function writeForm(root: HTMLElement, stop: string, color: string): void {
	controlIn(root)?.setCustomValidity(stop);
	const sent = root.querySelector<HTMLInputElement>('input[data-slot="value"]');
	if (sent) {
		sent.value = color;
	}
}

/** A framework that already holds this text draws nothing, also once a native reset emptied the input. */
export function writeText(root: HTMLElement, text: string): void {
	const control = controlIn(root);
	if (control && control.value !== text) {
		control.value = text;
	}
}

/** Listens to the field until `signal` aborts. */
export function connectField(root: HTMLElement, signal: AbortSignal): void {
	// Safari doesn't focus a button on a press, so focus would come back to something else.
	root.addEventListener(
		"click",
		({ target }) => (target as Element).closest<HTMLElement>('[data-slot="toggle"]')?.focus(),
		{ signal },
	);
	// On the document, since the form can be anywhere in it. The browser empties the input once the
	// event is over, and the page can still stop it until then.
	root.ownerDocument.addEventListener(
		"reset",
		(event) => {
			setTimeout(() => {
				if (!signal.aborted && !event.defaultPrevented && event.target === controlIn(root)?.form) {
					tell(root, RESET);
				}
			});
		},
		{ signal },
	);
}
