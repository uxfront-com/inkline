import type { DialogRecipeProps } from "../../recipes.ts";

/** Something people can run. */
export interface Command {
	/** What `run` fires with, unique in its group. */
	value: string;
	/** The name people read, and search. Say what it does and to what, like "Archive project". */
	label: string;
	/** Other words people use for it, like "create" for "New project". They're found, and never shown. */
	keywords?: Array<string>;
	/** The keys that run it from the page, as text to show, like "⌘N". Your page listens for them. */
	shortcut?: string;
	/** Keeps it in the list, where the highlight skips it and nothing runs it. */
	disabled?: boolean;
	/** The commands its second step shows, like the people to assign something to. */
	page?: Array<Command | CommandGroup>;
}

/** A heading over some of the commands. */
export interface CommandGroup {
	label: string;
	commands: Array<Command>;
}

/** What the list holds: commands and groups of them, in order. */
export type CommandItem = Command | CommandGroup;

export interface CommandPaletteBaseProps {
	/**
	 * The dialog's `id`. Every other id starts with it, so they're the same on the server and in the
	 * browser.
	 */
	id: string;
	/** What people can run: commands, and groups of them. */
	commands: Array<CommandItem>;
	/** The heading that names the palette. On a command's page, the command's name takes its place. */
	title?: string;
	/** The text field's name, which screen readers read and voice control users say. */
	label?: string;
	/** Text shown in the empty field, like "Type a command". */
	placeholder?: string;
	/**
	 * Opens and closes it from anywhere on the page. `mod` is ⌘ on Apple devices and Ctrl elsewhere.
	 * `""` turns it off.
	 */
	openShortcut?: string;
	/**
	 * Finds and ranks the commands as people type. Off, the first page shows `commands` as they are, so
	 * a server can find them. The palette always filters a command's own page.
	 */
	filter?: boolean;
	/**
	 * With `filter` off, the text that `commands` are the results for. Until it's the text in the
	 * field, nothing is highlighted, so `Enter` can't run a result of an older search.
	 */
	resultsFor?: string;
	/** Says that commands are on their way. */
	loading?: boolean;
	/** How wide it gets, at most. */
	size?: "sm" | "md" | "lg";
	/** The close button's label, which screen readers read and voice control users say. */
	closeLabel?: string;
	/** The label of the button that goes back a page. */
	backLabel?: string;
	/** Shown, and announced, when no command matches. */
	emptyLabel?: string;
	/** Shown, and announced, while commands load. */
	loadingLabel?: string;
	/** What screen readers hear once people stop typing, for one match. `{count}` is the number. */
	resultLabel?: string;
	/** The same, for any other number of matches. */
	resultsLabel?: string;
}

export interface CommandPaletteProps
	extends CommandPaletteBaseProps, Pick<DialogRecipeProps, "color" | "variant"> {}

/** The props that say what the palette shows. */
export interface PaletteSettings {
	id: string;
	commands: Array<CommandItem>;
	title: string;
	filter: boolean;
	resultsFor: string | undefined;
	loading: boolean;
	emptyLabel: string;
	loadingLabel: string;
	resultLabel: string;
	resultsLabel: string;
}

/** What the component hands over: its props, and whether it's open. */
export interface LayerSettings extends PaletteSettings {
	open: boolean;
	openShortcut: string;
}

/** The props `ICommandPaletteBase` gives the part of it that works with the page. */
export interface CommandPaletteControlBaseProps {
	/** What the palette shows, and whether it's open. */
	settings: LayerSettings;
	/** Changes when the list has to scroll. */
	place: string;
}

/** What people have done since the palette opened. */
export interface PaletteState {
	/** The text in the field. */
	text: string;
	/** Whether people typed since the page opened. Text the app puts in the field doesn't count. */
	typed: boolean;
	/** The pages people opened, one inside the other. */
	pages: Array<PalettePage>;
	/** The command people moved to, by its row's `key`, and the text it was picked for. */
	moved?: { key: string; query: string };
	/** Whether a screen reader may follow the highlight. */
	heard: boolean;
}

/** A command's page, with the commands it had as it opened. */
export interface PalettePage {
	/** The row people came from, which going back highlights. */
	key: string;
	title: string;
	items: Array<CommandItem>;
}
