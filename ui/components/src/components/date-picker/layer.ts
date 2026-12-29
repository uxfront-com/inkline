/**
 * What the Date Picker does in the page, with no framework in it: the errors and the dates the form
 * reads, focus as the calendar opens, closing it after a pick, and the form's reset. Only
 * `IDatePickerBase` imports it, and only from its hooks, since Astro's package leaves the announcer out.
 */
import { prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { PRESSED } from "../calendar/pressed";

/** Tells the component its calendar closed. */
export const CLOSED = "datepickerclosed";
/** Tells the component its form was reset. */
export const RESET = "datepickerreset";

/** Tells the component its page set another value or language. */
export const CHANGED = "datepickerchanged";

const DAY = '[data-slot="day"]';
const popupOf = (root: HTMLElement) => root.querySelector<HTMLElement>("[popover]");
const controls = (root: HTMLElement) => [
	...root.querySelectorAll<HTMLInputElement>('input[data-slot="control"]'),
];

export const isOpen = (root: HTMLElement) => !!popupOf(root)?.matches(":popover-open");

/** The text in an input, or `""` for an end that isn't there. */
export const textAt = (root: HTMLElement, index: number) => controls(root)[index]?.value ?? "";

/** Which of the inputs an event is on, or `-1`. */
export const controlAt = (root: HTMLElement, target: EventTarget | null) =>
	controls(root).indexOf(target as HTMLInputElement);

/** Whether a `<label>` names the first input. */
export const hasLabel = (root: HTMLElement) => !!controls(root)[0]?.labels?.length;

/** Before any text goes in, since a native date field drops text that isn't an ISO date. */
export function toText(root: HTMLElement): void {
	for (const control of controls(root)) {
		control.type = "text";
	}
}

/** A native reset empties the inputs, and a framework that already holds this text draws nothing. */
export function writeTexts(root: HTMLElement, texts: Array<string>): void {
	controls(root).forEach((control, index) => {
		control.value = texts[index] ?? "";
	});
}

/** Puts the errors and the dates where the form reads them. `Enter` submits before a framework draws. */
export function writeForm(root: HTMLElement, stops: Array<string>, dates: Array<string>): void {
	controls(root).forEach((control, index) => control.setCustomValidity(stops[index] ?? ""));
	root.querySelectorAll<HTMLInputElement>('input[data-slot="value"]').forEach((input, index) => {
		input.value = dates[index] ?? "";
	});
}

/** Two frames, by when a page that turns a pick down has done so. */
const drawn = (then: () => void) =>
	requestAnimationFrame(() => {
		requestAnimationFrame(then);
	});

/** Safari doesn't focus a button on a press, so focus would come back to something else. */
function onClick({ target }: MouseEvent): void {
	(target as Element).closest<HTMLElement>('[data-slot="toggle"]')?.focus();
}

/** Closes after a pick, also of the day that's already picked, which changes nothing people could see. */
function onPressed(root: HTMLElement, { target, detail: half }: CustomEvent<string>): void {
	// Halfway through a range it stays open, and a day people can't pick keeps it open, with its reason.
	if (half || (target as Element).getAttribute("aria-disabled") === "true") {
		return;
	}
	drawn(() => popupOf(root)?.hidePopover());
}

/** Marks the Calendar's one tab stop, which is where the Popover puts focus as it opens. */
function markFocus(root: HTMLElement): void {
	const popup = popupOf(root);
	popup?.querySelector("[data-autofocus]")?.removeAttribute("data-autofocus");
	popup?.querySelector(`${DAY}[tabindex="0"]`)?.setAttribute("data-autofocus", "");
}

/** Listens until `signal` aborts. It keeps the live region too, since a pick closes the Calendar that speaks. */
export function connectDatePicker(root: HTMLElement, signal: AbortSignal): void {
	prepareAnnouncer(root);
	// In the capture phase, since neither event bubbles.
	const capture = { signal, capture: true };
	root.addEventListener(
		"beforetoggle",
		(event) => {
			if (event.target === popupOf(root) && event.newState === "open") {
				markFocus(root);
			}
		},
		capture,
	);
	root.addEventListener(
		"toggle",
		(event) => {
			if (event.target === popupOf(root) && event.newState === "closed") {
				root.dispatchEvent(new CustomEvent(CLOSED));
			}
		},
		capture,
	);
	root.addEventListener("click", onClick, { signal });
	root.addEventListener(PRESSED, (event) => onPressed(root, event as CustomEvent<string>), {
		signal,
	});
	// On the document, since the form can be anywhere in it. The browser empties the inputs once the
	// event is over, and the page can still stop it until then.
	root.ownerDocument.addEventListener(
		"reset",
		(event) => {
			setTimeout(() => {
				if (
					!signal.aborted &&
					!event.defaultPrevented &&
					event.target === controls(root)[0]?.form
				) {
					root.dispatchEvent(new CustomEvent(RESET));
				}
			});
		},
		{ signal },
	);
}

/** Reaches the listener that holds the logic, from a watcher outside it. */
export const tellChanged = (root: HTMLElement) => root.dispatchEvent(new CustomEvent(CHANGED));

export const disconnectDatePicker = (root: HTMLElement) => releaseAnnouncer(root);
