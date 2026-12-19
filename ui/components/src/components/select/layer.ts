// What a Select does in the page, with no framework in it: opening and closing its panel, the keys,
// the highlight, the press on its label, the form's reset and its validation, and removing a tag.
// `ISelectBase` hands it the root once it's mounted, and everything else is read from the elements:
// the `<select>` holds the options and the value, the button is the control, and the panel is a
// `popover="auto"` listbox, which the browser keeps in the top layer and closes on a press outside.
//
// A pick goes through the `<select>`: this sets what's selected there, then fires the `input` and
// `change` the `<select>` would fire itself, and the component's binding reads it back, as it reads
// the native picker. The highlight is told to the component with `HIGHLIGHT_EVENT`, since it draws
// the options. Focus stays on the button, and `aria-activedescendant` follows the highlight.
//
// It follows APG's select-only combobox: the highlight stops at the ends, skips disabled options and
// moves ten with `PageUp` and `PageDown`. The Dropdown Menu moves real focus between its items and
// wraps, since its standard asks for that.
import { announce, prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { startPosition } from "../../floating/position";
import { moveHighlight } from "../../list/listbox";
import type { ListboxOption } from "../../list/listbox";
import { createTypeahead } from "../../list/typeahead";
import type { Typeahead } from "../../list/typeahead";
import { fillLabel } from "./value";

/**
 * The event the root gets as the highlight moves, with the highlighted option's index among every
 * option as its `detail`, or `-1` for none. The component listens to it, since it draws the options.
 */
export const HIGHLIGHT_EVENT = "select-highlight";

/** The gap to the field when the panel's CSS sets no margin. */
const DEFAULT_GAP = 4;
/** The space the panel keeps from the screen's edge. */
const EDGE = 16;
/** How far `PageUp` and `PageDown` move the highlight. */
const PAGE = 10;

interface Select {
	root: HTMLElement;
	select: HTMLSelectElement;
	button: HTMLButtonElement;
	panel: HTMLElement;
	/** The highlighted option's index, while the panel is open. */
	active: number | undefined;
	typeahead: Typeahead;
	/** Whether the button's next click came from its label, which focuses it and opens nothing. */
	fromLabel: boolean;
	/** Whether the panel was open as the button was pressed, which closed it. */
	pressedWhileOpen: boolean;
	stopPosition?: () => void;
	/** A value just removed: its index among the tags, its label, and whether focus moves after it. */
	removed?: { index: number; label: string; moveFocus: boolean };
	/** Whether it has used the live region, so it lets go of it when it leaves. */
	speaks: boolean;
	controller: AbortController;
}

const selects = new WeakMap<HTMLElement, Select>();

/** Starts following a Select from its root, once it's mounted. */
export function connectSelect(root: HTMLElement): void {
	disconnectSelect(root);
	const select = root.querySelector<HTMLSelectElement>(":scope > select");
	const button = root.querySelector<HTMLButtonElement>(':scope > button[role="combobox"]');
	const panel = root.querySelector<HTMLElement>(':scope > [role="listbox"]');
	if (!select || !button || !panel) {
		return;
	}
	const controller = new AbortController();
	const state: Select = {
		root,
		select,
		button,
		panel,
		active: undefined,
		typeahead: createTypeahead(),
		fromLabel: false,
		pressedWhileOpen: false,
		speaks: false,
		controller,
	};
	selects.set(root, state);
	const { signal } = controller;
	const document = root.ownerDocument;

	disableOptions(select);
	rememberDefaults(select);

	button.addEventListener("keydown", (event) => onKeydown(state, event), { signal });
	// `Space` clicks a button as it comes up, which would open the panel again.
	button.addEventListener(
		"keyup",
		(event) => {
			if (event.key === " ") event.preventDefault();
		},
		{ signal },
	);
	button.addEventListener("pointerdown", () => (state.pressedWhileOpen = isOpen(state)), {
		signal,
	});
	button.addEventListener("click", () => onClick(state), { signal });
	button.addEventListener("blur", () => close(state), { signal });

	// A press in the panel keeps focus on the button, so the keys keep working.
	panel.addEventListener("mousedown", (event) => event.preventDefault(), { signal });
	panel.addEventListener(
		"click",
		(event) => {
			const option = (event.target as Element | null)?.closest('[role="option"]');
			const index = option ? options(state).indexOf(option as HTMLElement) : -1;
			if (index >= 0) pick(state, index);
		},
		{ signal },
	);
	panel.addEventListener(
		"toggle",
		(event) => {
			if ((event as ToggleEvent).newState === "closed") closed(state);
		},
		{ signal },
	);

	// A press on a `<label for>` clicks the button. A native select only takes focus, so this notes
	// it on the way down, before the button hears the click.
	document.addEventListener(
		"click",
		(event) => {
			const target = event.target as Element | null;
			if (target === button) return;
			const label = target?.closest?.("label");
			state.fromLabel = !!label && label.control === button;
		},
		{ signal, capture: true },
	);

	// The browser focuses the hidden `<select>` to report a missing value. Focus moves to the button
	// in the same handler: Chromium hides its message on any later change of focus.
	select.addEventListener(
		"focus",
		() => {
			if (!isNative(state)) button.focus();
		},
		{ signal },
	);

	// A form's reset puts back each option's default selectedness with no event of its own, so the
	// binding hears one once it's done, after the microtasks that follow a reset button's click.
	window.addEventListener(
		"reset",
		(event) => {
			if (event.target !== select.form) return;
			setTimeout(() => {
				if (!event.defaultPrevented) notify(select);
			});
		},
		{ signal, capture: true },
	);

	// A press on a tag's remove button removes its value.
	root.addEventListener(
		"click",
		(event) => {
			const remove = (event.target as Element | null)?.closest('[data-slot="remove"]');
			const tag = remove?.closest('[data-slot="tags"] > *');
			if (!remove || tag?.parentElement?.parentElement !== root) return;
			removeAt(state, [...tag.parentElement.children].indexOf(tag), true);
		},
		{ signal },
	);

	// A dialog closes on `Escape` from the window, after the Select has heard it. One that closes
	// takes the panel with it.
	root.parentElement?.closest("dialog")?.addEventListener("close", () => close(state), { signal });
}

/** Closes the panel and lets go of everything the Select holds. */
export function disconnectSelect(root: HTMLElement): void {
	const state = selects.get(root);
	if (!state) return;
	close(state);
	state.stopPosition?.();
	state.typeahead.reset();
	state.controller.abort();
	if (state.speaks) releaseAnnouncer(root);
	selects.delete(root);
}

/** Closes the panel, like when the native rendering takes over. */
export function closeSelect(root: HTMLElement): void {
	const state = selects.get(root);
	if (state) close(state);
}

/**
 * Settles the Select once its new value is in the page: after a value was removed, focus moves to the
 * remove button now in its place, or to the button when there's none, and `removedLabel`, where
 * `{label}` stands for its label, is announced.
 */
export function settleSelect(root: HTMLElement, removedLabel: string): void {
	const state = selects.get(root);
	const removed = state?.removed;
	if (!state || !removed) return;
	state.removed = undefined;
	if (removed.moveFocus) {
		const next = root.querySelectorAll<HTMLElement>(
			':scope > [data-slot="tags"] [data-slot="remove"]',
		)[removed.index];
		(next ?? state.button).focus();
	}
	announce(root, fillLabel(removedLabel, "label", removed.label));
}

/** What's wrong with the Select, for a warning in development. */
export function selectProblems(root: HTMLElement): Array<string> {
	const problems: Array<string> = [];
	const controls = [...root.querySelectorAll<HTMLElement>(":scope > select, :scope > button")];
	const named = controls.some(
		(control) =>
			Array.from((control as HTMLButtonElement).labels ?? []).some((label) =>
				label.textContent?.trim(),
			) ||
			control.hasAttribute("aria-label") ||
			control.hasAttribute("aria-labelledby"),
	);
	if (!named) {
		problems.push(
			"has no accessible name: give it a <label for>, put it in a Field, or an ariaLabel.",
		);
	}
	if (!controls.some((control) => control.id) && !root.querySelector(":scope > select[name]")) {
		problems.push("has no id or name: give it one, so the control can point at its options.");
	}
	return problems;
}

const isOpen = (state: Select) => state.panel.matches(":popover-open");
/** Whether the `<select>` is the control, before the script runs or on a touch screen. */
const isNative = (state: Select) => state.select.getAttribute("data-slot") === "control";
const isMultiple = (state: Select) => state.select.multiple;
/** The `<select>`'s options, but for the one that stands for no value. */
const nativeOptions = (state: Select) =>
	Array.from(state.select.options).filter((option) => !option.hidden);
/** The panel's options, in the same order. */
const options = (state: Select) =>
	Array.from(state.panel.querySelectorAll<HTMLElement>('[role="option"]'));
/** Each option as the highlight sees it. */
const rows = (state: Select): Array<{ option: ListboxOption }> =>
	nativeOptions(state).map((option) => ({
		option: { value: option.value, label: option.label, disabled: option.disabled },
	}));
const pickedIndex = (state: Select) => nativeOptions(state).findIndex((option) => option.selected);

/**
 * A form's reset goes back to each option's default selectedness, its `selected` attribute, which a
 * framework that renders in the page doesn't write. It's set from the value the Select mounted with,
 * and what's picked is put back after it, since setting it can select an option.
 */
/**
 * Disables the native options marked `data-disabled`, so a native picker can't choose them. The
 * component can't bind `disabled` on an `<option>` in every framework, so the script sets it.
 */
function disableOptions(select: HTMLSelectElement): void {
	for (const option of select.options) {
		if (!option.hidden) option.disabled = option.hasAttribute("data-disabled");
	}
}

/** Catches the native options up with new `options`. */
export function refreshSelect(root: HTMLElement): void {
	const state = selects.get(root);
	if (state) disableOptions(state.select);
}

function rememberDefaults(select: HTMLSelectElement): void {
	const picked = Array.from(select.options, (option) => [option, option.selected] as const);
	const none = !picked.some(([option, selected]) => selected && !option.hidden);
	for (const [option, selected] of picked) {
		option.defaultSelected = option.hidden ? none : selected;
	}
	for (const [option, selected] of picked) {
		option.selected = selected;
	}
}

/** Fires what the `<select>` fires as people change it, so its binding and the form hear it. */
function notify(select: HTMLSelectElement): void {
	select.dispatchEvent(new Event("input", { bubbles: true }));
	select.dispatchEvent(new Event("change", { bubbles: true }));
}

function highlight(state: Select, index: number | undefined): void {
	state.active = index;
	state.root.dispatchEvent(new CustomEvent(HIGHLIGHT_EVENT, { detail: index ?? -1 }));
	if (index === undefined) return;
	requestAnimationFrame(() => {
		if (isOpen(state)) options(state)[index]?.scrollIntoView({ block: "nearest" });
	});
}

function open(state: Select, to?: number): void {
	const { button, panel, root } = state;
	if (isOpen(state) || isNative(state) || button.disabled) return;
	if (button.getAttribute("aria-readonly") === "true") return;
	// The panel carries the control's name: its own `aria-label`, or its label's text.
	const labelledby = button.getAttribute("aria-labelledby");
	const name = button.getAttribute("aria-label") ?? button.labels?.[0]?.textContent?.trim();
	if (labelledby) panel.setAttribute("aria-labelledby", labelledby);
	else if (name) panel.setAttribute("aria-label", name);
	// Read while it's closed: once a popover is open, `auto` computes to the margin the browser uses.
	panel.style.margin = "";
	const margin = Number.parseFloat(getComputedStyle(panel).marginTop);
	panel.showPopover();
	const picked = pickedIndex(state);
	highlight(state, to ?? (picked >= 0 ? picked : moveHighlight(rows(state), undefined, 1)));
	state.stopPosition = startPosition(root, panel, {
		placement: "bottom",
		offset: Number.isNaN(margin) ? DEFAULT_GAP : margin,
		padding: EDGE,
		fitHeight: true,
		align: "start",
		matchWidth: true,
	});
}

function close(state: Select): void {
	if (isOpen(state)) state.panel.hidePopover();
}

function closed(state: Select): void {
	state.stopPosition?.();
	state.stopPosition = undefined;
	state.typeahead.reset();
	highlight(state, undefined);
}

/** Picks an option, or toggles it with `multiple`. A single Select closes. */
function pick(state: Select, index: number): void {
	const { select } = state;
	const option = nativeOptions(state)[index];
	if (!option || option.disabled) return;
	if (isMultiple(state)) {
		option.selected = !option.selected;
		highlight(state, index);
		notify(select);
		return;
	}
	close(state);
	if (!option.selected) {
		select.value = option.value;
		notify(select);
	}
}

/** Removes the value at `index` among the tags. */
function removeAt(state: Select, index: number, moveFocus: boolean): void {
	const option = nativeOptions(state).filter((each) => each.selected)[index];
	if (!option) return;
	if (!state.speaks) {
		state.speaks = true;
		prepareAnnouncer(state.root);
	}
	option.selected = false;
	state.removed = { index, label: option.label, moveFocus };
	notify(state.select);
}

function onClick(state: Select): void {
	// Safari doesn't focus a clicked button, and the keys run on focus.
	state.button.focus();
	if (state.fromLabel || state.pressedWhileOpen) {
		state.fromLabel = false;
		state.pressedWhileOpen = false;
		return;
	}
	if (isOpen(state)) close(state);
	else open(state);
}

/** A key that typed a character, with no modifier that makes it a shortcut. */
const printable = (event: KeyboardEvent) =>
	event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

/** Moves the highlight to the option that starts with what people typed. */
function typeahead(state: Select, key: string): void {
	const list = rows(state);
	const found = state.typeahead.find(
		key,
		list.map((row) => row.option.label),
		state.active ?? -1,
		(index) => !list[index]?.option.disabled,
	);
	if (found !== undefined) highlight(state, found);
}

// APG's keys for a select-only combobox. Focus stays on the button the whole time.
function onKeydown(state: Select, event: KeyboardEvent): void {
	if (event.defaultPrevented || event.isComposing) return;
	if (state.button.getAttribute("aria-readonly") === "true") return;
	const { key } = event;
	const space = key === " ";
	const list = rows(state);

	if (!isOpen(state)) {
		if (key === "Backspace" && isMultiple(state)) {
			const count = nativeOptions(state).filter((option) => option.selected).length;
			if (count) {
				event.preventDefault();
				removeAt(state, count - 1, false);
			}
		} else if (key === "ArrowDown" || key === "Enter" || space) {
			event.preventDefault();
			open(state);
		} else if (key === "ArrowUp" || key === "Home") {
			event.preventDefault();
			open(state, moveHighlight(list, undefined, 1));
		} else if (key === "End") {
			event.preventDefault();
			open(state, moveHighlight(list, undefined, -1));
		} else if (printable(event)) {
			event.preventDefault();
			open(state);
			if (!isOpen(state)) return;
			// With nothing picked, the first option is only a default, and a letter can land on it.
			if (pickedIndex(state) < 0) state.active = undefined;
			typeahead(state, key);
			if (state.active === undefined) highlight(state, moveHighlight(list, undefined, 1));
		}
		return;
	}

	const active = state.active;
	if (space && state.typeahead.typing()) {
		// Space is part of what people type, as in "New Zealand".
		event.preventDefault();
		typeahead(state, key);
	} else if (key === "ArrowDown" || key === "ArrowUp") {
		event.preventDefault();
		if (key === "ArrowUp" && event.altKey) {
			// Several values close and keep what people toggled, as `Tab` does.
			if (active !== undefined && !isMultiple(state)) pick(state, active);
			close(state);
		} else {
			highlight(state, moveHighlight(list, active, key === "ArrowDown" ? 1 : -1));
		}
	} else if (key === "Home" || key === "End") {
		event.preventDefault();
		highlight(state, moveHighlight(list, undefined, key === "Home" ? 1 : -1));
	} else if (key === "PageDown" || key === "PageUp") {
		event.preventDefault();
		highlight(state, moveHighlight(list, active, key === "PageDown" ? PAGE : -PAGE));
	} else if (key === "Enter" || space) {
		event.preventDefault();
		if (active !== undefined) pick(state, active);
	} else if (key === "Tab") {
		// Not canceled, so focus goes on. A single value takes the highlighted option, as APG says,
		// while several keep what people toggled.
		if (active !== undefined && !isMultiple(state)) pick(state, active);
		close(state);
	} else if (key === "Escape") {
		// It goes no further, so a Dialog or a Popover around the Select stays open.
		event.preventDefault();
		event.stopPropagation();
		close(state);
	} else if (printable(event)) {
		event.preventDefault();
		typeahead(state, key);
	}
}
