// What a Combobox does in the page, with no framework in it: opening and closing its panel, the keys,
// the highlight, settling the text, the form's reset and its validation, removing a tag and what's
// announced. `IComboboxBase` hands it the root and its settings once it's mounted, and again as they
// change.
//
// The value, the text and the highlight are the component's, since it draws them, so this tells it
// what they become with an event on the root for each: `VALUE_EVENT`, `TEXT_EVENT`, `HIGHLIGHT_EVENT`
// and, for the create option, `CREATE_EVENT`. Once a new value is in the page, `settleCombobox` fires
// the `input` and `change` the `<select>` would fire itself, so its form hears them.
//
// It follows APG's editable combobox with list autocomplete and manual selection. Focus stays in the
// text field, `aria-activedescendant` follows the highlight, typing highlights nothing, and letters,
// `Space`, `Home`, `End` and the side arrows are the text field's own.
import { announce, prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { startPosition } from "../../floating/position";
import { moveHighlight } from "../../list/listbox";
import type { SelectItem, SelectOption } from "../select/types.ts";
import { fillLabel, flatOptions } from "../select/value";
import {
	CREATE_INDEX,
	creatableText,
	displayText,
	fold,
	isOptionValue,
	isOwnText,
	matches,
	optionNamed,
	queryOf,
	resolveValues,
	sameValues,
} from "./match";

/** The value becomes `detail`, an array of values with none, one or several. */
export const VALUE_EVENT = "combobox-value";
/** The text field goes back to the value's own text, `detail`, from what people typed. */
export const TEXT_EVENT = "combobox-text";
/**
 * The highlight moves to `detail`: an option's index among every option in the list, `CREATE_INDEX`
 * for the create option, or `-1` for none.
 */
export const HIGHLIGHT_EVENT = "combobox-highlight";
/** People picked the create option, with the text it adds as `detail`. */
export const CREATE_EVENT = "combobox-create";

/** The gap to the field when the panel's CSS sets no margin. */
const DEFAULT_GAP = 4;
/** The space the panel keeps from the screen's edge. */
const EDGE = 16;
/** How far `PageUp` and `PageDown` move the highlight. */
const PAGE = 10;
/** How long typing pauses before the count is read, as in GOV.UK's accessible-autocomplete. */
const COUNT_PAUSE = 1400;
/** The `keyCode` of a key an input method took, which Safari sends after `isComposing` ends. */
const COMPOSING_KEY = 229;
/** The fields that keep `Enter` from submitting a form with no submit button, past the first one. */
const BLOCKS_SUBMIT = new Set([
	"text",
	"search",
	"url",
	"tel",
	"email",
	"password",
	"date",
	"month",
	"week",
	"time",
	"datetime-local",
	"number",
]);

/** What the component hands over: its props, and what's picked. */
export interface ComboboxSettings {
	options: Array<SelectItem>;
	picked: Array<SelectOption>;
	multiple: boolean;
	filter: boolean;
	allowCustomValue: boolean;
	creatable: boolean;
	createLabel: string;
	emptyLabel: string;
	resultLabel: string;
	resultsLabel: string;
	removedLabel: string;
}

/** What's left to do once a new value is in the page. */
interface Pending {
	/** Submits the form, for an `Enter` that changed the value first. */
	submit?: boolean;
	/** A value just removed: its index among the tags, its label, and whether focus moves after it. */
	removed?: { index: number; label: string; moveFocus: boolean };
}

interface Combobox {
	root: HTMLElement;
	select: HTMLSelectElement;
	input: HTMLInputElement;
	panel: HTMLElement;
	settings: ComboboxSettings;
	/** The values it mounted with, which a form's reset returns to. */
	first: Array<string>;
	/** The highlight, as `HIGHLIGHT_EVENT` gives it. */
	active: number;
	pending?: Pending;
	countTimer?: ReturnType<typeof setTimeout>;
	stopPosition?: () => void;
	/** Whether it has used the live region, so it lets go of it when it leaves. */
	speaks: boolean;
	controller: AbortController;
}

const comboboxes = new WeakMap<HTMLElement, Combobox>();

/** Starts following a Combobox from its root, once it's mounted. */
export function connectCombobox(root: HTMLElement, settings: ComboboxSettings): void {
	disconnectCombobox(root);
	const select = root.querySelector<HTMLSelectElement>(":scope > select");
	const input = root.querySelector<HTMLInputElement>(':scope > input[role="combobox"]');
	const toggle = root.querySelector<HTMLButtonElement>(':scope > [data-slot="arrow"]');
	const panel = root.querySelector<HTMLElement>(':scope > [role="listbox"]');
	if (!select || !input || !toggle || !panel) {
		return;
	}
	const controller = new AbortController();
	const state: Combobox = {
		root,
		select,
		input,
		panel,
		settings,
		first: settings.picked.map((option) => option.value),
		active: -1,
		speaks: false,
		controller,
	};
	comboboxes.set(root, state);
	const { signal } = controller;
	const document = root.ownerDocument;

	syncSelect(state);

	input.addEventListener("keydown", (event) => onKeydown(state, event), { signal });
	input.addEventListener("input", (event) => onInput(state, event), { signal });
	input.addEventListener(
		"change",
		(event) => {
			// The `<select>` fires the `change` a listener on the Combobox or its form hears.
			event.stopPropagation();
			// The browser fills the field without focus, so the text settles at once.
			if (!isFocused(state)) settleText(state);
		},
		{ signal },
	);
	input.addEventListener("focus", () => speak(state), { signal });
	input.addEventListener(
		"blur",
		() => {
			settleText(state);
			close(state);
		},
		{ signal },
	);

	// A press on the toggle or in the panel keeps focus in the text, so the keys keep working. One on
	// the field around the text puts the caret in it, with no blur between.
	root.addEventListener(
		"mousedown",
		(event) => {
			const target = event.target as Element;
			if (target === input || target.closest('[data-slot="remove"]')) return;
			event.preventDefault();
			if (!panel.contains(target) && !toggle.contains(target)) input.focus();
		},
		{ signal },
	);
	toggle.addEventListener(
		"click",
		() => {
			input.focus();
			if (isOpen(state)) close(state);
			else open(state);
		},
		{ signal },
	);
	panel.addEventListener(
		"click",
		(event) => {
			const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
			const row = option && rows(state)[optionElements(state).indexOf(option)];
			if (row) pick(state, row);
		},
		{ signal },
	);
	panel.addEventListener(
		"toggle",
		(event) => {
			if (event.newState === "closed") closed(state);
		},
		{ signal },
	);
	// The panel is a `manual` popover, since a press in the text is outside it and mustn't close it.
	document.addEventListener(
		"pointerdown",
		(event) => {
			if (!root.contains(event.target as Node)) close(state);
		},
		{ signal, capture: true },
	);

	// A press on a tag's remove button removes its value.
	root.addEventListener(
		"click",
		(event) => {
			const remove = (event.target as Element).closest('[data-slot="remove"]');
			const tag = remove?.closest('[data-slot="tags"] > *');
			if (!tag || tag.parentElement?.parentElement !== root) return;
			removeAt(state, [...tag.parentElement.children].indexOf(tag), true);
		},
		{ signal },
	);

	// The browser focuses the hidden `<select>` to report a missing value. Focus moves to the text in
	// the same handler: Chromium hides its message on any later change of focus.
	select.addEventListener("focus", () => input.focus(), { signal });

	// A form's reset fires before it resets its controls, so this waits until it's done.
	window.addEventListener(
		"reset",
		(event) => {
			if (event.target !== select.form) return;
			setTimeout(() => {
				if (!event.defaultPrevented && !signal.aborted) reset(state);
			});
		},
		{ signal, capture: true },
	);

	// A dialog that closes takes the panel with it.
	root.parentElement?.closest("dialog")?.addEventListener("close", () => close(state), { signal });
}

/** Closes the panel and lets go of everything the Combobox holds. */
export function disconnectCombobox(root: HTMLElement): void {
	const state = comboboxes.get(root);
	if (!state) return;
	close(state);
	state.stopPosition?.();
	clearTimeout(state.countTimer);
	state.controller.abort();
	if (state.speaks) releaseAnnouncer(root);
	comboboxes.delete(root);
}

/** Takes the component's new settings, once what they change is in the page. */
export function configureCombobox(root: HTMLElement, settings: ComboboxSettings): void {
	const state = comboboxes.get(root);
	if (!state) return;
	const before = flatOptions(state.settings.options)[state.active];
	state.settings = settings;
	syncSelect(state);
	// The highlight follows its option as the list around it changes, and goes with it.
	const after = before && rows(state).find((row) => row.option.value === before.value);
	if (before && after?.index !== state.active) highlight(state, after?.index ?? -1);
}

/** Finishes a change once the new value is in the page: its events, its focus and its message. */
export function settleCombobox(root: HTMLElement): void {
	const state = comboboxes.get(root);
	const pending = state?.pending;
	if (!state || !pending) return;
	state.pending = undefined;
	syncSelect(state);
	state.select.dispatchEvent(new Event("input", { bubbles: true }));
	state.select.dispatchEvent(new Event("change", { bubbles: true }));
	if (pending.removed) {
		const { index, label, moveFocus } = pending.removed;
		if (moveFocus) {
			const next = root.querySelectorAll<HTMLElement>(
				':scope > [data-slot="tags"] [data-slot="remove"]',
			)[index];
			(next ?? state.input).focus();
		}
		speak(state);
		announce(root, fillLabel(state.settings.removedLabel, "label", label));
	}
	if (pending.submit) submit(state);
}

/** What's wrong with the Combobox, for a warning in development. */
export function comboboxProblems(root: HTMLElement, settings: ComboboxSettings): Array<string> {
	const problems: Array<string> = [];
	const input = root.querySelector<HTMLInputElement>(':scope > input[role="combobox"]');
	const named =
		Array.from(input?.labels ?? []).some((label) => label.textContent?.trim()) ||
		input?.hasAttribute("aria-label") ||
		input?.hasAttribute("aria-labelledby");
	if (!named) {
		problems.push(
			"has no accessible name: give it a <label for>, put it in a Field, or an ariaLabel.",
		);
	}
	if (!input?.id && !root.querySelector(":scope > select[name]")) {
		problems.push("has no id or name: give it one, so the text field can point at its options.");
	}
	if (settings.multiple && settings.allowCustomValue) {
		problems.push("ignores allowCustomValue with multiple: use creatable to add new values.");
	}
	return problems;
}

/** An option the panel shows, or the create option, and its place as the highlight counts it. */
interface Row {
	option: SelectOption;
	index: number;
}

const isOpen = (state: Combobox) => state.panel.matches(":popover-open");
const isFocused = ({ input }: Combobox) => input.ownerDocument.activeElement === input;
const optionElements = (state: Combobox) =>
	Array.from(state.panel.querySelectorAll<HTMLElement>('[role="option"]'));
const display = ({ settings }: Combobox) => displayText(settings.picked, settings.multiple);
const query = (state: Combobox) => queryOf(state.input.value, display(state));
const created = (state: Combobox) => {
	const { options, picked, creatable } = state.settings;
	return creatableText(options, picked, query(state), creatable);
};
const tell = (state: Combobox, event: string, detail: unknown) =>
	state.root.dispatchEvent(new CustomEvent(event, { detail }));

/** The options that match what people typed, in the panel's order, without the create option. */
function matching(state: Combobox): Array<Row> {
	const { options, filter } = state.settings;
	const typed = filter ? query(state) : "";
	return flatOptions(options)
		.map((option, index) => ({ option, index }))
		.filter(({ option }) => !typed || matches(option.label, typed));
}

/** Every option in the panel, in its order, the create option last. */
function rows(state: Combobox): Array<Row> {
	const text = created(state);
	return text
		? [...matching(state), { option: { value: text, label: text }, index: CREATE_INDEX }]
		: matching(state);
}

/** Whether an option stands for one of `values`, or, for the blank one, for none. */
const holds = (option: HTMLOptionElement, values: Array<string>) =>
	option.hidden ? values.length === 0 : values.includes(option.value);

/**
 * Selects what's picked in the `<select>`, and marks what it mounted with as each option's default,
 * so a form's reset lands on it. Not every framework writes either once an option comes or goes.
 */
function syncSelect({ select, settings, first }: Combobox): void {
	const values = settings.picked.map((option) => option.value);
	const list = Array.from(select.options);
	for (const option of list) {
		option.defaultSelected = holds(option, first);
	}
	for (const option of list) {
		option.selected = holds(option, values);
	}
}

/** Takes its place among the live region's users, before there's something to say. */
function speak(state: Combobox): void {
	state.speaks = true;
	prepareAnnouncer(state.root);
}

/** Shows the value's own text, `text`, in place of what people typed. */
function showValue(state: Combobox, text: string): void {
	state.input.value = text;
	tell(state, TEXT_EVENT, text);
}

/** Changes the value, and returns whether it's a new one. `settleCombobox` does what's `pending`. */
function commit(state: Combobox, values: Array<string>, pending: Pending = {}): boolean {
	const { settings } = state;
	const now = settings.picked.map((option) => option.value);
	if (sameValues(values, now)) return false;
	const picked = resolveValues(settings.options, values, true, settings.picked);
	// Taken at once, since focus can leave before the component has drawn it.
	state.settings = { ...settings, picked };
	state.pending = pending;
	tell(
		state,
		VALUE_EVENT,
		picked.map((option) => option.value),
	);
	return true;
}

function highlight(state: Combobox, index: number): void {
	state.active = index;
	tell(state, HIGHLIGHT_EVENT, index);
	if (index === -1) return;
	requestAnimationFrame(() => {
		if (!isOpen(state)) return;
		const place = rows(state).findIndex((row) => row.index === state.active);
		optionElements(state)[place]?.scrollIntoView({ block: "nearest" });
	});
}

/** Moves the highlight `step` rows, from the one highlighted, or from the list's near end. */
function move(state: Combobox, step: number): void {
	const list = rows(state);
	const place = list.findIndex((row) => row.index === state.active);
	const next = moveHighlight(list, place < 0 ? undefined : place, step);
	const row = next === undefined ? undefined : list[next];
	if (row) highlight(state, row.index);
}

function open(state: Combobox): void {
	const { input, panel, root } = state;
	if (isOpen(state) || input.disabled || input.readOnly) return;
	// The panel carries the text field's name: its own `aria-label`, or its label's text.
	const name = input.getAttribute("aria-label") ?? input.labels?.[0]?.textContent?.trim();
	if (name) panel.setAttribute("aria-label", name);
	// Read while it's closed: once a popover is open, `auto` computes to the margin the browser uses.
	panel.style.margin = "";
	const margin = Number.parseFloat(getComputedStyle(panel).marginTop);
	panel.showPopover();
	state.stopPosition = startPosition(root, panel, {
		placement: "bottom",
		offset: Number.isNaN(margin) ? DEFAULT_GAP : margin,
		padding: EDGE,
		fitHeight: true,
		align: "start",
		matchWidth: true,
	});
}

function close(state: Combobox): void {
	clearTimeout(state.countTimer);
	if (isOpen(state)) state.panel.hidePopover();
}

function closed(state: Combobox): void {
	// A `toggle` arrives a moment later, when the panel may be open again.
	if (isOpen(state)) return;
	state.stopPosition?.();
	state.stopPosition = undefined;
	highlight(state, -1);
}

/** Picks an option or the create option, or toggles it with `multiple`. A single value closes. */
function pick(state: Combobox, { option, index }: Row): void {
	if (option.disabled) return;
	const { multiple, picked } = state.settings;
	if (index === CREATE_INDEX) tell(state, CREATE_EVENT, option.value);
	if (!multiple) {
		close(state);
		commit(state, [option.value]);
		showValue(state, option.label);
		return;
	}
	const values = picked.map((each) => each.value);
	commit(
		state,
		values.includes(option.value)
			? values.filter((value) => value !== option.value)
			: [...values, option.value],
	);
	// The text clears for the next search, and the highlight stays on the option people toggled.
	showValue(state, "");
	highlight(state, index === CREATE_INDEX ? -1 : index);
}

/**
 * Settles the text as people leave the field, press `Tab`, or `Enter` with nothing highlighted. Text
 * that's an option's label picks it, text of people's own stays where `allowCustomValue` keeps it, and
 * any other goes back to what the field showed. Returns whether the value changed.
 */
function settleText(state: Combobox, pending: Pending = {}): boolean {
	const { options, picked, multiple, allowCustomValue } = state.settings;
	const typed = state.input.value.trim();
	const shown = display(state);
	const option = typed ? optionNamed(options, typed) : undefined;
	if (multiple) {
		const values = picked.map((each) => each.value);
		const changed =
			!!option &&
			!values.includes(option.value) &&
			commit(state, [...values, option.value], pending);
		if (state.input.value) showValue(state, "");
		return changed;
	}
	// Text people didn't change keeps its value, even when another option has the same label.
	if (state.input.value === shown) return false;
	// Nor does an option's label in another case or without its accents. Text of people's own goes on,
	// since its case and accents are part of the value.
	if (fold(typed) === fold(shown) && !isOwnText(options, picked[0])) {
		showValue(state, shown);
		return false;
	}
	let next = picked.map((each) => each.value);
	let text = shown;
	if (!typed) {
		next = [];
		text = "";
	} else if (option) {
		next = [option.value];
		text = option.label;
	} else if (allowCustomValue && !isOptionValue(options, typed)) {
		next = [typed];
		text = typed;
	}
	const changed = commit(state, next, pending);
	showValue(state, text);
	return changed;
}

/** Removes the value at `index` among the tags. */
function removeAt(state: Combobox, index: number, moveFocus: boolean): void {
	const { picked } = state.settings;
	const removed = picked[index];
	if (!removed) return;
	commit(
		state,
		picked.filter((option) => option !== removed).map((option) => option.value),
		{ removed: { index, label: removed.label, moveFocus } },
	);
}

/** Goes back to the values it mounted with, with no event, as a form's own controls do. */
function reset(state: Combobox): void {
	const { options, picked, multiple } = state.settings;
	close(state);
	commit(state, state.first);
	state.pending = undefined;
	syncSelect(state);
	showValue(state, displayText(resolveValues(options, state.first, true, picked), multiple));
}

/** Submits the form as `Enter` in a text field does, through its default button. */
function submit({ select }: Combobox): void {
	const { form } = select;
	if (!form) return;
	const controls = Array.from(form.elements);
	const submitter = controls.find(
		(control): control is HTMLButtonElement => (control as HTMLButtonElement).type === "submit",
	);
	if (submitter?.disabled) return;
	// With no submit button, `Enter` only submits a form with one text field.
	const fields = controls.filter(
		(control) =>
			control.localName === "input" && BLOCKS_SUBMIT.has((control as HTMLInputElement).type),
	);
	if (!submitter && fields.length > 1) return;
	form.requestSubmit(submitter);
}

function onInput(state: Combobox, event: Event): void {
	// The Combobox's own `input` is the `<select>`'s, when the value changes, never on every key.
	event.stopPropagation();
	// The browser fills the field without focus, and the panel stays closed.
	if (!isFocused(state)) return;
	// Nothing is highlighted while people type, so `Enter` keeps what they typed.
	highlight(state, -1);
	open(state);
	countSoon(state);
}

/** Announces how many options match, once typing pauses, so it doesn't talk over what people type. */
function countSoon(state: Combobox): void {
	clearTimeout(state.countTimer);
	state.countTimer = setTimeout(() => {
		if (!isOpen(state)) return;
		const { createLabel, emptyLabel, resultLabel, resultsLabel } = state.settings;
		const count = matching(state).length;
		const text = created(state);
		if (count > 0) {
			const template = count === 1 ? resultLabel : resultsLabel;
			announce(state.root, fillLabel(template, "count", String(count)));
		} else {
			announce(state.root, text ? fillLabel(createLabel, "text", text) : emptyLabel);
		}
	}, COUNT_PAUSE);
}

function onKeydown(state: Combobox, event: KeyboardEvent): void {
	if (event.defaultPrevented || event.isComposing || event.keyCode === COMPOSING_KEY) return;
	if (state.input.readOnly) return;
	const { key, altKey } = event;
	const { multiple, picked } = state.settings;
	const opened = isOpen(state);
	const row = opened ? rows(state).find((each) => each.index === state.active) : undefined;

	if (key === "ArrowDown") {
		event.preventDefault();
		open(state);
		if (opened || !altKey) move(state, 1);
	} else if (key === "ArrowUp") {
		event.preventDefault();
		if (altKey) {
			close(state);
		} else {
			open(state);
			move(state, -1);
		}
	} else if ((key === "PageDown" || key === "PageUp") && opened) {
		event.preventDefault();
		move(state, key === "PageDown" ? PAGE : -PAGE);
	} else if (key === "Enter") {
		if (!opened) {
			// The form submits what people see, so a value that changes is in the page first.
			if (settleText(state, { submit: true })) event.preventDefault();
			return;
		}
		// People were choosing, so `Enter` doesn't submit.
		event.preventDefault();
		if (row) {
			pick(state, row);
		} else {
			settleText(state);
			close(state);
		}
	} else if (key === "Tab") {
		// Not canceled, so focus goes on. Several values keep what people toggled.
		if (row && !multiple) pick(state, row);
		else settleText(state);
		close(state);
	} else if (key === "Escape") {
		if (opened) {
			close(state);
		} else if (state.input.value) {
			if (!multiple) commit(state, []);
			showValue(state, "");
		} else {
			return;
		}
		// It goes no further, so a Dialog around the Combobox stays open until there's nothing to clear.
		event.preventDefault();
		event.stopPropagation();
	} else if (key === "Backspace" && multiple && !state.input.value && picked.length > 0) {
		event.preventDefault();
		removeAt(state, picked.length - 1, false);
	}
}
