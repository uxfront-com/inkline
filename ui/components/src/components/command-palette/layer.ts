// What a Command Palette does in the page, with no framework in it: the shortcut, the keys, the
// presses, its pages, when a screen reader hears the highlight, what's announced, and running a command
// once the dialog has closed. `ICommandPaletteBase` hands it the palette's element and its settings once
// it's mounted, and again as they change. The Dialog around it does the modal.
//
// It holds what people have done, a `PaletteState`, and works out from it what's highlighted as each key
// comes in, so an `Enter` right after the last letter runs what matches all of it, drawn or not. It
// tells the component with an event on the palette for each change: `STATE_EVENT`, `OPEN_EVENT` and
// `RUN_EVENT`.
//
// Focus stays in the text field, `aria-activedescendant` follows the highlight, and letters, `Space`,
// `Home`, `End` and the side arrows are the text field's own.
import { announce, prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { countSoon, isComposing, showOption, stepOf } from "../../list/filtering";
import { moveHighlight } from "../../list/listbox";
import { CLOSE_REQUEST, closeDialog, closeRequest } from "../dialog/modal";
import { tidy } from "./rank";
import { parseShortcut, pressesShortcut } from "./shortcut";
import type { CommandItem, PaletteState } from "./types.ts";
import { initialState, isGroup, pageOf, paletteView } from "./view";
import type { PaletteRow, PaletteSettings } from "./view.ts";

/** What people have done is now `detail`, a `PaletteState`. */
export const STATE_EVENT = "command-palette-state";
/** Asks to open the palette, or to close it, as `detail` says. */
export const OPEN_EVENT = "command-palette-open";
/** The palette has closed and given focus back, and the command with the value `detail` runs. */
export const RUN_EVENT = "command-palette-run";

/** How long typing pauses before a screen reader follows the highlight, so it doesn't cut a letter. */
const HEAR_PAUSE = 500;
/** The `inputType` of a change with no letter typed: deleting, undoing and pasting. */
const EDITS = /^(?:delete|history|insertFrom)/;
/** The keys that move the caret. */
const CARET_KEYS = new Set(["ArrowLeft", "ArrowRight", "Home", "End"]);

/** What the component hands over: its props, and whether it's open. */
export interface LayerSettings extends PaletteSettings {
	open: boolean;
	openShortcut: string;
}

interface Palette {
	root: HTMLElement;
	dialog: HTMLDialogElement;
	input: HTMLInputElement;
	settings: LayerSettings;
	state: PaletteState;
	/** The value to run once the dialog has closed. */
	chosen?: string;
	/** Whether a key went down since it opened, so one may still be down as it closes. */
	pressed: boolean;
	/** Whether the shortcut's last press did something, which its repeats go by. */
	used: boolean;
	/** Calls off the count that waits for typing to pause. */
	stopCount?: () => void;
	hearTimer?: ReturnType<typeof setTimeout>;
	/** The problems it has warned about, so each is said once. */
	told: Set<string>;
	controller: AbortController;
}

/** The palettes in the page, in the order they came. */
const palettes = new Map<HTMLElement, Palette>();

/** Starts following a palette from its element, once it's mounted. */
export function connectPalette(root: HTMLElement, settings: LayerSettings, text: string): void {
	disconnectPalette(root);
	const dialog = root.closest("dialog");
	const input = root.querySelector<HTMLInputElement>('[role="combobox"]');
	if (!dialog || !input) return;
	const controller = new AbortController();
	const palette: Palette = {
		root,
		dialog,
		input,
		settings: { ...settings, open: false },
		state: initialState(text),
		pressed: false,
		used: false,
		told: new Set(),
		controller,
	};
	palettes.set(root, palette);
	const { signal } = controller;

	window.addEventListener("keydown", (event) => onShortcut(palette, event), { signal });
	window.visualViewport?.addEventListener("resize", () => fit(palette), { signal });
	// On the dialog, since the close button in its header can have focus too, and before the Dialog's own
	// listener.
	dialog.addEventListener("keydown", (event) => onAnyKey(palette, event), {
		signal,
		capture: true,
	});
	dialog.addEventListener("click", (event) => onClick(palette, event), { signal });
	dialog.addEventListener(
		CLOSE_REQUEST,
		(event) => {
			if (closeRequest(event).reason === "escape") onEscape(palette);
			else closePalette(root);
		},
		{ signal },
	);
	// The native `close` fires once the dialog has closed and given focus back. Running the command last
	// lets it win: one that opens a dialog, or moves focus, does it after.
	dialog.addEventListener("close", () => runChosen(palette), { signal });

	input.addEventListener("keydown", (event) => onKeydown(palette, event), { signal });
	input.addEventListener("input", (event) => onInput(palette, event), { signal });
	// The text is no form's, so a listener on one around the palette never hears of it.
	input.addEventListener("change", (event) => event.stopPropagation(), { signal });
	input.addEventListener("focus", () => prepareAnnouncer(root), { signal });
	input.addEventListener("click", () => hear(palette, "never"), { signal });
	// A press on a command or a button keeps focus in the text, so the keys keep working.
	root.addEventListener(
		"mousedown",
		(event) => {
			if (event.target !== input) event.preventDefault();
		},
		{ signal },
	);
	configurePalette(root, settings);
}

/**
 * Lets go of everything the palette holds. Returns the value of a command that still has to run, for a
 * page that takes the palette away as it closes and so never hears its `close`.
 */
export function disconnectPalette(root: HTMLElement): string | undefined {
	const palette = palettes.get(root);
	if (!palette) return undefined;
	const { chosen } = palette;
	stopWaiting(palette);
	palette.controller.abort();
	palettes.delete(root);
	// It gives focus back first, so the command still runs last.
	closeDialog(palette.dialog);
	ignoreHeldKey(palette);
	releaseAnnouncer(root);
	return chosen;
}

/** Takes the component's new settings, once what they change is in the page. */
export function configurePalette(root: HTMLElement, settings: LayerSettings): void {
	const palette = palettes.get(root);
	if (!palette) return;
	const wasOpen = palette.settings.open;
	const before = view(palette).status;
	palette.settings = settings;
	if (!settings.open) {
		if (wasOpen) closed(palette);
		return;
	}
	if (!wasOpen) {
		fit(palette);
		if (settings.loading) sayAfterTyping(palette);
		return;
	}
	// Results that arrive once people have stopped typing are said as they do.
	if (view(palette).status !== before && !palette.stopCount) say(palette);
}

/** Puts the app's own text in the field. It highlights nothing until people type. */
export function setPaletteText(root: HTMLElement, text: string): void {
	const palette = palettes.get(root);
	if (palette && palette.state.text !== text) update(palette, { text });
}

/** Asks to close the palette, which leaves the command people were about to run. */
export function closePalette(root: HTMLElement): void {
	const palette = palettes.get(root);
	if (!palette) return;
	palette.chosen = undefined;
	tell(palette, OPEN_EVENT, false);
}

/**
 * Keeps the highlighted command in view. With none, the list starts at its top. It waits a frame, since
 * Qwik calls it before the command is drawn.
 */
export function showHighlight(root: HTMLElement): void {
	requestAnimationFrame(() => {
		const option = root.querySelector('[data-active="true"]');
		const list = root.querySelector('[role="listbox"]');
		if (option) showOption(option);
		else if (list) list.scrollTop = 0;
	});
}

/** What's wrong with the palette that hasn't been said yet, for a warning in development. */
export function paletteProblems(root: HTMLElement): Array<string> {
	const palette = palettes.get(root);
	if (!palette) return [];
	const { commands, openShortcut } = palette.settings;
	const problems = commandProblems(commands);
	if (openShortcut && !parseShortcut(openShortcut)) {
		problems.push(
			`ignores the shortcut "${openShortcut}": give it a modifier, like openShortcut="mod+k".`,
		);
	}
	for (const other of palettes.values()) {
		// Only the later of the two says so.
		if (other === palette) break;
		if (openShortcut && other.settings.openShortcut === openShortcut) {
			problems.push(
				`opens with "${openShortcut}", as another palette on this page does: keep one, or change one's openShortcut.`,
			);
		}
	}
	const news = problems.filter((problem) => !palette.told.has(problem));
	for (const problem of news) palette.told.add(problem);
	return news;
}

/** A value twice in one group, or with two names. The same command in two groups is fine. */
function commandProblems(
	items: Array<CommandItem>,
	names = new Map<string, string>(),
): Array<string> {
	const problems: Array<string> = [];
	const loose = new Set<string>();
	for (const item of items) {
		const group = isGroup(item) ? new Set<string>() : loose;
		for (const { value, label, page } of isGroup(item) ? item.commands : [item]) {
			const name = names.get(value);
			if (group.has(value)) {
				problems.push(`has "${value}" twice in one group: give each command a value of its own.`);
			} else if (name !== undefined && name !== label) {
				problems.push(`has two names for "${value}", "${name}" and "${label}": keep one.`);
			}
			group.add(value);
			names.set(value, label);
			if (page) problems.push(...commandProblems(page, names));
		}
	}
	return problems;
}

const view = ({ settings, state }: Palette) => paletteView(settings, state);
const tell = ({ root }: Palette, event: string, detail: unknown) =>
	root.dispatchEvent(new CustomEvent(event, { detail }));

/** Changes what people have done, and has the component draw it. */
function update(palette: Palette, change: Partial<PaletteState>): void {
	palette.state = { ...palette.state, ...change };
	const { text } = palette.state;
	// At once, since people can type the next letter before the component has drawn it.
	if (palette.input.value !== text) palette.input.value = text;
	tell(palette, STATE_EVENT, palette.state);
}

/** Clears what people typed, and with it the highlight. */
function startOver(palette: Palette, change: Partial<PaletteState> = {}): void {
	clearTimeout(palette.hearTimer);
	update(palette, { text: "", typed: false, moved: undefined, heard: false, ...change });
}

/**
 * Says when a screen reader may follow the highlight. While people type, it waits for a pause. When they
 * delete, or move through the text, it stops, since NVDA says nothing about the text while an option has
 * `aria-activedescendant`.
 */
function hear(palette: Palette, when: "after a pause" | "never"): void {
	clearTimeout(palette.hearTimer);
	if (palette.state.heard) update(palette, { heard: false });
	if (when === "after a pause") {
		palette.hearTimer = setTimeout(() => update(palette, { heard: true }), HEAR_PAUSE);
	}
}

/** What screen readers hear about the list, with the first match when its option hasn't been read. */
function sentence(palette: Palette): string {
	const { status, active } = view(palette);
	return active && status && !palette.state.heard ? `${status}. ${active.option.label}` : status;
}

function say(palette: Palette): void {
	const text = sentence(palette);
	if (text) announce(palette.root, text);
}

function sayAfterTyping(palette: Palette): void {
	palette.stopCount?.();
	palette.stopCount = countSoon(palette.root, () => {
		palette.stopCount = undefined;
		return sentence(palette);
	});
}

/** A new page is said at once, since focus stays where it is, so nothing else would say it. */
function sayPage(palette: Palette): void {
	palette.stopCount?.();
	palette.stopCount = undefined;
	announce(palette.root, `${view(palette).heading}. ${sentence(palette)}`);
}

function stopWaiting(palette: Palette): void {
	palette.stopCount?.();
	palette.stopCount = undefined;
	clearTimeout(palette.hearTimer);
}

function openPage(palette: Palette, row: PaletteRow): void {
	startOver(palette, { pages: [...palette.state.pages, pageOf(row)] });
	sayPage(palette);
}

function goBack(palette: Palette): void {
	const { pages } = palette.state;
	const page = pages.at(-1);
	if (!page) return;
	// The Back button goes with the last page, and focus would go with it.
	palette.input.focus();
	// Back to the command that opened the page, so people carry on where they were.
	startOver(palette, {
		pages: pages.slice(0, -1),
		moved: { key: page.key, query: "" },
		heard: true,
	});
	sayPage(palette);
}

/** Runs a command once the palette has closed, or opens its page. */
function choose(palette: Palette, row: PaletteRow | undefined): void {
	if (!row || row.option.disabled) return;
	if (row.option.page) {
		openPage(palette, row);
		return;
	}
	palette.chosen = row.option.value;
	tell(palette, OPEN_EVENT, false);
}

function runChosen(palette: Palette): void {
	const { chosen } = palette;
	palette.chosen = undefined;
	if (chosen !== undefined) tell(palette, RUN_EVENT, chosen);
}

/**
 * Starts afresh once it's closed, and never as it opens, which could wipe the first letters of someone
 * who types fast.
 */
function closed(palette: Palette): void {
	stopWaiting(palette);
	ignoreHeldKey(palette);
	startOver(palette, { pages: [] });
}

/**
 * Keeps a key that's still down from the page behind. The palette closes on the first press and gives
 * focus back, so the repeats would press the button there, or close the Dialog under it. Another key
 * can't repeat before it's pressed, so the next press ends this. Waiting for the key to be let go
 * wouldn't do, since a Mac says nothing when that happens under ⌘.
 */
function ignoreHeldKey(palette: Palette): void {
	if (!palette.pressed) return;
	palette.pressed = false;
	const controller = new AbortController();
	window.addEventListener(
		"keydown",
		(event) => {
			if (event.repeat) {
				event.preventDefault();
				event.stopImmediatePropagation();
			} else {
				controller.abort();
			}
		},
		{ signal: controller.signal, capture: true },
	);
}

/**
 * Fits the palette in the room an on-screen keyboard leaves. It shrinks only the visual viewport, which
 * no CSS unit sees. Zooming in with two fingers shrinks it too, by its scale, and mustn't count.
 */
function fit({ dialog, settings }: Palette): void {
	const { visualViewport } = window;
	if (!visualViewport || !settings.open) return;
	const room = Math.round(visualViewport.height * visualViewport.scale);
	dialog.style.setProperty("--command-palette--room", `${room}px`);
}

/** Whether another modal dialog is open, or, while the palette is, has focus over it. */
function yields({ dialog, settings }: Palette, event: KeyboardEvent): boolean {
	if (!settings.open) return dialog.ownerDocument.querySelector("dialog:modal") !== null;
	// A key pressed with focus nowhere has the document for its target, which has no `closest()`.
	const around = (event.target as Partial<Element>).closest?.("dialog:modal");
	return !!around && around !== dialog;
}

function onShortcut(palette: Palette, event: KeyboardEvent): void {
	const { open, openShortcut } = palette.settings;
	// A control that has used the key, like an editor that adds a link, canceled it on its way here.
	if (event.defaultPrevented || isComposing(event)) return;
	if (!pressesShortcut(event, openShortcut)) return;
	// Holding the keys down doesn't open and close it over and over, and does what the press did.
	if (!event.repeat) {
		palette.used = !yields(palette, event);
		if (palette.used && open) closePalette(palette.root);
		else if (palette.used) tell(palette, OPEN_EVENT, true);
	}
	if (palette.used) event.preventDefault();
}

/** Any key in the dialog, before what has focus hears it. */
function onAnyKey(palette: Palette, event: KeyboardEvent): void {
	palette.pressed = true;
	// An `Escape` that ends a composition is the input method's, and one that's held down is still the
	// first press, so neither reaches the Dialog.
	if (event.key !== "Escape" || !(event.repeat || isComposing(event))) return;
	event.stopPropagation();
	if (event.repeat) event.preventDefault();
}

/** The Dialog asks, whatever has focus in it: it clears the text, then goes back, then closes. */
function onEscape(palette: Palette): void {
	if (palette.state.text) {
		palette.input.focus();
		startOver(palette);
		sayAfterTyping(palette);
	} else if (palette.state.pages.length > 0) {
		goBack(palette);
	} else {
		closePalette(palette.root);
	}
}

function onClick(palette: Palette, event: MouseEvent): void {
	const target = event.target as Element;
	const option = target.closest('[role="option"]');
	if (option) {
		// The second press of a double click on a command with a page would run what's under it there.
		if (event.detail > 1) return;
		choose(
			palette,
			view(palette).rows.find((row) => row.id === option.id),
		);
	} else if (target.closest('[data-slot="back"]')) {
		goBack(palette);
	} else if (target.closest('[data-slot="close"]')) {
		closePalette(palette.root);
	}
}

function onInput(palette: Palette, event: InputEvent): void {
	event.stopPropagation();
	update(palette, { text: palette.input.value, typed: true, moved: undefined, heard: false });
	hear(palette, EDITS.test(event.inputType) ? "never" : "after a pause");
	sayAfterTyping(palette);
}

function onKeydown(palette: Palette, event: KeyboardEvent): void {
	if (event.defaultPrevented || isComposing(event)) return;
	const { key } = event;
	const { text, pages } = palette.state;
	if (key === "Enter") {
		// Never a form's, and never twice for one press.
		event.preventDefault();
		if (!event.repeat) choose(palette, view(palette).active);
	} else if (key === "Backspace" && !text && pages.length > 0) {
		event.preventDefault();
		// Holding it down to clear the text stops there.
		if (!event.repeat) goBack(palette);
	} else if (CARET_KEYS.has(key)) {
		hear(palette, "never");
	} else if (stepOf(event) && !hasModifier(event)) {
		event.preventDefault();
		move(palette, stepOf(event));
	}
}

/** With one, the arrows move or select in the text. */
const hasModifier = (event: KeyboardEvent) =>
	event.shiftKey || event.ctrlKey || event.altKey || event.metaKey;

/** Moves the highlight `step` rows. With none, down goes in from the top, and up to the last command. */
function move(palette: Palette, step: number): void {
	const { rows, active } = view(palette);
	const from = active && rows.indexOf(active);
	const next = moveHighlight(rows, from, active ? step : Math.max(step, -1));
	const row = next === undefined ? undefined : rows[next];
	if (!row) return;
	clearTimeout(palette.hearTimer);
	const moved = { key: row.key, query: tidy(palette.state.text) };
	update(palette, { moved, heard: true });
}
