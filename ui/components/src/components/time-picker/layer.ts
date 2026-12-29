/**
 * What the Time Picker does in the page, with no framework in it: the list and its keys, what the
 * form reads, and the form's reset. Focus stays in the input, and the component draws the highlight.
 * Only `ITimePickerBase` imports it, and only from its hooks, since Astro's package leaves the
 * announcer out.
 */
import { prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { startPosition } from "../../floating/position";
import { countSoon, isComposing, showOption, stepOf } from "../../options/filtering";

/** Tells the component which time is highlighted, or `""` for none. */
export const HIGHLIGHT = "timepickerhighlight";
/** Tells the component people took a time from the list. */
export const PICK = "timepickerpick";
/** Tells the component its form was reset. */
export const RESET = "timepickerreset";
/** Tells the component its page set another value, language or limit. */
export const CHANGED = "timepickerchanged";
/** Tells the component its list opened or closed. */
export const OPENED = "timepickeropened";
/** Tells the component people asked for the list while no time in it fits their text. */
export const WHOLE = "timepickerwhole";
/** Tells the list its page locked the field, or unlocked it. */
const LOCKED = "timepickerlocked";

/** The gap between the field and the list, when its CSS sets none. */
const GAP = 4;
/** The room kept between the list and the edge of the screen. */
const EDGE = 16;

const ARROW = '[data-slot="arrow"]';
const LIST = '[role="listbox"]';
const OPTION = '[role="option"]';

const controlOf = (root: HTMLElement) =>
	root.querySelector<HTMLInputElement>('input[data-slot="control"]');
const listOf = (root: HTMLElement) => root.querySelector<HTMLElement>(LIST);
const optionsOf = (root: HTMLElement) => [
	...(listOf(root)?.querySelectorAll<HTMLElement>(OPTION) ?? []),
];
const isOpen = (root: HTMLElement) => !!listOf(root)?.matches(":popover-open");
const tell = (root: HTMLElement, type: string, detail?: unknown) =>
	root.dispatchEvent(new CustomEvent(type, { detail }));

/** Reaches the listener that holds the logic, from a watcher outside it. */
export const tellChanged = (root: HTMLElement) => tell(root, CHANGED);
export const tellLocked = (root: HTMLElement) => tell(root, LOCKED);

/** Whether a `<label>` names the input. */
export const hasLabel = (root: HTMLElement) => !!controlOf(root)?.labels?.length;

/** Two frames, by when every framework has drawn a key. */
const drawn = (then: () => void) =>
	requestAnimationFrame(() => {
		requestAnimationFrame(then);
	});

/** Puts the error and the time where the form reads them. `Enter` submits before a framework draws. */
export function writeForm(root: HTMLElement, stop: string, sent: string): void {
	controlOf(root)?.setCustomValidity(stop);
	const hidden = root.querySelector<HTMLInputElement>('input[data-slot="value"]');
	if (hidden) {
		hidden.value = sent;
	}
}

/** Listens until `signal` aborts. `countLabel` says how many times are left. */
export function connectTimePicker(
	root: HTMLElement,
	signal: AbortSignal,
	countLabel: (count: number) => string,
): void {
	const input = controlOf(root);
	const field = input?.parentElement;
	if (!input || !field) {
		return;
	}
	const page = root.ownerDocument;
	/** The highlighted time, or `""`. */
	let active = "";
	/** Counts what people did, so a list on its way to open knows it came too late. */
	let turn = 0;
	let stopPosition: (() => void) | undefined;
	let stopCount: (() => void) | undefined;
	prepareAnnouncer(root);

	const isLocked = () => input.readOnly || input.disabled;
	const optionAt = (time: string) => optionsOf(root).find((option) => option.dataset.time === time);

	/** Runs `then` once the list is drawn, unless people did something else since. */
	const soon = (then: () => void) => {
		turn += 1;
		const mine = turn;
		drawn(() => {
			if (!signal.aborted && mine === turn && !isLocked()) {
				then();
			}
		});
	};
	const highlight = (time: string) => {
		active = time;
		tell(root, HIGHLIGHT, time);
		showOption(time ? optionAt(time) : undefined);
	};
	/** Closes the list, and stops one that's about to open and the count it would say. */
	const close = () => {
		turn += 1;
		stopCount?.();
		stopPosition?.();
		stopPosition = undefined;
		if (isOpen(root)) {
			listOf(root)?.hidePopover();
		}
		highlight("");
		tell(root, OPENED, false);
	};
	const show = () => {
		const list = listOf(root);
		if (!list || isOpen(root)) {
			return;
		}
		// Its CSS has the gap, which placing it last time wrote over.
		list.style.margin = "";
		const gap = Number.parseFloat(getComputedStyle(list).marginTop);
		list.showPopover();
		stopPosition = startPosition(field, list, {
			placement: "bottom",
			offset: Number.isNaN(gap) ? GAP : gap,
			padding: EDGE,
			fitHeight: true,
			align: "start",
			matchWidth: true,
		});
		tell(root, OPENED, true);
		const start = list.querySelector<HTMLElement>("[data-start]");
		if (start) {
			list.scrollTop = start.offsetTop;
		}
	};
	/** Opens the list people asked for, then runs `then`. When no time fits their text, they get them all. */
	const open = (then?: () => void) => {
		if (isLocked()) {
			return;
		}
		if (optionsOf(root).length > 0) {
			show();
			then?.();
			return;
		}
		tell(root, WHOLE);
		soon(() => {
			show();
			then?.();
		});
	};
	/** Takes a time. A taken one keeps the list open, so people can take another. */
	const pick = (option: HTMLElement) => {
		if (option.getAttribute("aria-disabled") !== "true") {
			tell(root, PICK, option.dataset.time);
			close();
		}
	};
	/** Moves the highlight and stops at either end. The first move goes to where the list opens. */
	const move = (step: number) => {
		const options = optionsOf(root);
		const at = options.findIndex((option) => option.dataset.time === active);
		const next =
			at < 0
				? options.find((option) => option.hasAttribute("data-start"))
				: options[Math.min(options.length - 1, Math.max(0, at + step))];
		highlight(next?.dataset.time ?? "");
	};

	// The APG's keys for an editable combobox. Every other key edits the text, as in any text field.
	const onKey = (event: KeyboardEvent) => {
		if (event.defaultPrevented || isComposing(event) || isLocked()) {
			return;
		}
		const { key, altKey } = event;
		const wasOpen = isOpen(root);
		const step = stepOf(event);
		const isArrow = key === "ArrowDown" || key === "ArrowUp";
		const option = wasOpen && active ? optionAt(active) : undefined;
		if (step !== 0 && (wasOpen || isArrow)) {
			event.preventDefault();
			if (altKey && key === "ArrowUp") {
				close();
			} else if (wasOpen) {
				move(step);
			} else {
				open(altKey ? undefined : () => move(step));
			}
		} else if (key === "Enter" && option) {
			// People were choosing, so it picks and submits nothing.
			event.preventDefault();
			pick(option);
		} else if (key === "Enter") {
			// The browser fires `change` and submits the form next.
			close();
		} else if (key === "Tab" && option) {
			pick(option);
		} else if (key === "Escape" && wasOpen) {
			// It goes no further, so a Dialog around the field stays open.
			event.preventDefault();
			event.stopPropagation();
			close();
		}
	};

	/** Opens the list on what people typed, or closes it when nothing fits, and says how many are left. */
	const onInput = () => {
		// Autofill types too, without focus, and leaves the list closed.
		if (page.activeElement !== input) {
			return;
		}
		highlight("");
		stopCount?.();
		soon(() => {
			if (!input.value.trim() || optionsOf(root).length === 0) {
				close();
				return;
			}
			show();
		});
		stopCount = countSoon(root, () => countLabel(optionsOf(root).length));
	};

	const onClick = (event: MouseEvent) => {
		const pressed = event.target as Element;
		const option = pressed.closest<HTMLElement>(OPTION);
		if (option) {
			pick(option);
		} else if (pressed.closest(ARROW)) {
			const wasOpen = isOpen(root);
			input.focus();
			if (wasOpen) {
				close();
			} else {
				open();
			}
		}
	};

	input.addEventListener("keydown", onKey, { signal });
	input.addEventListener("input", onInput, { signal });
	input.addEventListener("blur", close, { signal });
	// A press on the list or its button leaves focus in the input, which has the keys.
	root.addEventListener(
		"mousedown",
		(event) => {
			if ((event.target as Element).closest(`${LIST}, ${ARROW}`)) {
				event.preventDefault();
			}
		},
		{ signal },
	);
	root.addEventListener("click", onClick, { signal });
	// A list that left the page with `readonly` says nothing, so its state is put right here.
	root.addEventListener(LOCKED, close, { signal });
	// On the document, since the form can be anywhere in it. The browser empties the input once the
	// event is over, and the page can still stop it until then.
	page.addEventListener(
		"reset",
		(event) => {
			setTimeout(() => {
				if (!signal.aborted && !event.defaultPrevented && event.target === input.form) {
					close();
					tell(root, RESET);
				}
			});
		},
		{ signal },
	);
	signal.addEventListener("abort", () => {
		stopCount?.();
		stopPosition?.();
	});
}

export const disconnectTimePicker = (root: HTMLElement) => releaseAnnouncer(root);
