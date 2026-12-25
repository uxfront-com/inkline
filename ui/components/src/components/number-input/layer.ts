/**
 * What the Number Input does in the page, with no framework in it: the keys, the presses and holds on
 * its buttons, the error and the number its form reads, the form's reset, and what's said after a
 * step. Only `INumberInputBase` imports it, and only from its hooks, since Astro's package leaves the
 * announcer out. It tells the component what people did with an event on the root.
 */
import { announce, prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";

/** People stepped. The component cancels it when the number didn't move, so a held button stops. */
export const STEP = "numberinputstep";
/** A step or a run of them ended: people let go of a key or a button. */
export const SETTLED = "numberinputsettled";
/** People pressed `Enter`. The browser fires no `change` when they typed the same text again. */
export const ENTERED = "numberinputentered";
/** Its form was reset. */
export const RESET = "numberinputreset";
/** Its label's text changed. */
export const RENAMED = "numberinputrenamed";
/** Its page set another number or rule, or its framework drew it again. */
export const CHANGED = "numberinputchanged";

export interface StepDetail {
	direction: 1 | -1;
	/** `Page Up` and `Page Down` go further. */
	large: boolean;
}

/** How long a button is held before it repeats, and how often it then does, in milliseconds. */
const HOLD = 500;
const REPEAT = 75;
/** The click that ends a press can come a moment after it, on a touch screen. */
const AFTERMATH = 300;
/** Steps come in a row, so the number is said once they pause. */
const PAUSE = 300;

const CONTROL = 'input[data-slot="control"]';
const STEPPER = '[data-slot="decrease"], [data-slot="increase"]';
const KEYS = new Map<string, StepDetail>([
	["ArrowUp", { direction: 1, large: false }],
	["ArrowDown", { direction: -1, large: false }],
	["PageUp", { direction: 1, large: true }],
	["PageDown", { direction: -1, large: true }],
]);

const controlOf = (root: HTMLElement) => root.querySelector<HTMLInputElement>(CONTROL);

/**
 * Whether an event is on the text input. The server's number field fires its last `change` and
 * `focusout` as the text input takes its place, and nobody left it.
 */
export const isControl = (root: HTMLElement, target: EventTarget | null) =>
	target === controlOf(root) && (target as HTMLInputElement).type === "text";

export const textIn = (root: HTMLElement) => controlOf(root)?.value ?? "";

/** A native reset empties the input, and a framework that already holds this text draws nothing. */
export function writeText(root: HTMLElement, text: string): void {
	const control = controlOf(root);
	if (control?.type === "text" && control.value !== text) {
		control.value = text;
	}
}

/** Puts the error and the number where the form reads them. `Enter` submits before a framework draws. */
export function writeForm(root: HTMLElement, problem: string, sent: string): void {
	controlOf(root)?.setCustomValidity(problem);
	const hidden = root.querySelector<HTMLInputElement>('input[data-slot="value"]');
	if (hidden) {
		hidden.value = sent;
	}
}

export const hasFocus = (root: HTMLElement) => {
	const control = controlOf(root);
	return control !== null && control.matches(":focus");
};

/** Focus goes from the server's number field to the text input, with the caret after what's typed. */
export function focusControl(root: HTMLElement): void {
	const control = controlOf(root);
	control?.focus({ preventScroll: true });
	control?.setSelectionRange(control.value.length, control.value.length);
}

/** The field's own name, for the buttons' names. */
export function nameOf(root: HTMLElement): string {
	const control = controlOf(root);
	const labelledBy = control?.getAttribute("aria-labelledby")?.split(/\s+/);
	const texts = labelledBy
		? labelledBy.map((id) => root.ownerDocument.getElementById(id)?.textContent)
		: [
				control?.getAttribute("aria-label") ??
					Array.from(control?.labels ?? [], (label) => label.textContent).join(" "),
			];
	return texts.join(" ").replaceAll(/\s+/g, " ").trim();
}

const saying = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

/** Calls off what was about to be said, since people hear what they type themselves. */
export const hush = (root: HTMLElement) => clearTimeout(saying.get(root));

/** Says the number once steps pause, since screen readers don't notice text a script changes. */
export function saySoon(root: HTMLElement): void {
	hush(root);
	saying.set(
		root,
		setTimeout(() => {
			// With a real minus sign, since a screen reader can skip a hyphen as punctuation.
			announce(root, textIn(root).replace("-", "−"));
		}, PAUSE),
	);
}

const tell = (root: HTMLElement, type: string) => root.dispatchEvent(new CustomEvent(type));

/** Reaches the listener that holds the logic, from a watcher outside it. */
export const tellChanged = (root: HTMLElement) => tell(root, CHANGED);

/** Steps, and says whether the number moved. */
const step = (root: HTMLElement, detail: StepDetail) =>
	root.dispatchEvent(new CustomEvent(STEP, { detail, cancelable: true }));

/** Listens until `signal` aborts. */
export function connectNumberInput(root: HTMLElement, signal: AbortSignal): void {
	prepareAnnouncer(root);
	connectKeys(root, signal);
	connectButtons(root, signal);
	connectLabel(root, signal);
	// On the document, since the form can be anywhere in it. The browser empties the input once the
	// event is over, and the page can still stop it until then.
	root.ownerDocument.addEventListener(
		"reset",
		(event) => {
			setTimeout(() => {
				if (!signal.aborted && !event.defaultPrevented && event.target === controlOf(root)?.form) {
					tell(root, RESET);
				}
			});
		},
		{ signal },
	);
}

function connectKeys(root: HTMLElement, signal: AbortSignal): void {
	root.addEventListener(
		"keydown",
		(event) => {
			if (!isControl(root, event.target) || event.isComposing) {
				return;
			}
			if (event.key === "Enter") {
				tell(root, ENTERED);
			}
			const detail = KEYS.get(event.key);
			// With a modifier, the browser's own shortcut runs, like selecting to the start.
			const isPlain = !(event.shiftKey || event.ctrlKey || event.altKey || event.metaKey);
			if (detail && isPlain && !(event.target as HTMLInputElement).readOnly) {
				event.preventDefault();
				step(root, detail);
			}
		},
		{ signal },
	);
	root.addEventListener(
		"keyup",
		(event) => {
			if (isControl(root, event.target) && KEYS.has(event.key)) {
				tell(root, SETTLED);
			}
		},
		{ signal },
	);
}

const buttonAt = (target: EventTarget | null) =>
	(target as Element | null)?.closest<HTMLElement>(STEPPER) ?? undefined;

/** The buttons act on release, as a click does, and repeat while they're held. */
function connectButtons(root: HTMLElement, signal: AbortSignal): void {
	/** What the press has come to. The click after a hold, or after the pointer left, steps no more. */
	let press: "none" | "down" | "held" | "up" | "off" = "none";
	let pressed: HTMLElement | undefined;
	let pointer = -1;
	let repeating: ReturnType<typeof setTimeout> | undefined;
	let resting: ReturnType<typeof setTimeout> | undefined;

	const stepFrom = (button: HTMLElement) =>
		step(root, { direction: button.dataset["slot"] === "increase" ? 1 : -1, large: false });
	/** `isOff` when it ended anywhere but on the button. */
	const endPress = (isOff: boolean) => {
		if (press !== "down" && press !== "held") {
			return;
		}
		clearTimeout(repeating);
		if (press === "held") {
			tell(root, SETTLED);
		}
		press = press === "down" && !isOff ? "up" : "off";
	};

	root.addEventListener(
		"pointerdown",
		(event) => {
			const button = buttonAt(event.target);
			if (!button || event.button !== 0) {
				return;
			}
			// A touch belongs to the button until it ends, unless it's let go. Then leaving it is heard.
			const target = event.target as Element;
			if (target.hasPointerCapture(event.pointerId)) {
				target.releasePointerCapture(event.pointerId);
			}
			clearTimeout(resting);
			clearTimeout(repeating);
			press = "down";
			pressed = button;
			pointer = event.pointerId;
			const again = () => {
				press = "held";
				if (stepFrom(button)) {
					repeating = setTimeout(again, REPEAT);
				}
			};
			repeating = setTimeout(again, HOLD);
		},
		{ signal },
	);
	root.addEventListener(
		"pointerup",
		(event) => {
			if (event.pointerId === pointer && buttonAt(event.target) === pressed) {
				endPress(false);
			}
		},
		{ signal },
	);
	// In the capture phase, since it doesn't bubble.
	root.addEventListener(
		"pointerleave",
		(event) => {
			if (event.pointerId === pointer && event.target === pressed) {
				endPress(true);
			}
		},
		{ signal, capture: true },
	);
	for (const type of ["pointerup", "pointercancel"] as const) {
		window.addEventListener(
			type,
			(event) => {
				if (event.pointerId !== pointer) {
					return;
				}
				if (type === "pointercancel") {
					endPress(true);
				}
				// Until then, people can come back to a button they left, and it still steps no more.
				if (press === "off") {
					resting = setTimeout(() => {
						press = "none";
					}, AFTERMATH);
				}
			},
			{ signal },
		);
	}
	window.addEventListener("blur", () => endPress(true), { signal });
	root.addEventListener(
		"contextmenu",
		(event) => {
			// A long press on a touch screen would open a menu over the button.
			if (press === "held" && buttonAt(event.target)) {
				event.preventDefault();
			}
		},
		{ signal },
	);
	root.addEventListener(
		"click",
		(event) => {
			const button = buttonAt(event.target);
			if (!button) {
				return;
			}
			const isSpent = press === "off";
			press = "none";
			if (!isSpent) {
				stepFrom(button);
				tell(root, SETTLED);
			}
		},
		{ signal },
	);
	// Focus stays where it was as people press a button, so no phone opens its keyboard. A press on
	// the unit goes to the input.
	root.addEventListener(
		"mousedown",
		(event) => {
			const target = event.target as Element;
			if (!target.closest('[data-slot="field"]') || target.closest("input")) {
				return;
			}
			event.preventDefault();
			if (!buttonAt(target)) {
				controlOf(root)?.focus();
			}
		},
		{ signal },
	);
	signal.addEventListener("abort", () => {
		clearTimeout(repeating);
		clearTimeout(resting);
		hush(root);
	});
}

/** An app can put its label in another language with the Number Input none the wiser. */
function connectLabel(root: HTMLElement, signal: AbortSignal): void {
	const observer = new MutationObserver(() => tell(root, RENAMED));
	for (const label of controlOf(root)?.labels ?? []) {
		observer.observe(label, { characterData: true, childList: true, subtree: true });
	}
	signal.addEventListener("abort", () => observer.disconnect());
}

export const disconnectNumberInput = (root: HTMLElement) => releaseAnnouncer(root);
