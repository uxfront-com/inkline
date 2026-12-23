// What a Command Palette shows for its props and for what people have done in it, with no framework and
// no page in it. The markup and `layer.ts` both ask here, so the list people see and the one the keys
// move through can't differ.
import { listboxSections } from "../../list/listbox";
import type { ListboxItem, ListboxRow } from "../../list/listbox";
import { fillLabel } from "../select/value";
import { search, tidy } from "./rank";
import type { Command, CommandGroup, CommandItem, PalettePage, PaletteState } from "./types.ts";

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

/** A command as the list shows it. */
export interface PaletteRow extends ListboxRow {
	option: Command;
	/** Its group and value, which stay the same as the list around it changes. */
	key: string;
}

/** A group, or a run of commands outside any group, which has no `label`. */
export interface PaletteSection {
	key: string;
	label?: string;
	id?: string;
	rows: Array<PaletteRow>;
}

/** Everything the markup draws, and what's announced. */
export interface PaletteView {
	/** Names the page people are on. */
	heading: string;
	sections: Array<PaletteSection>;
	/** Every command in the list, in its order. */
	rows: Array<PaletteRow>;
	/** The highlighted command. */
	active: PaletteRow | undefined;
	/** Shown under the list, where it isn't an option that people could try to run, or `""`. */
	message: string;
	/** What screen readers hear about the list, or `""` while it holds the results for older text. */
	status: string;
}

export const isGroup = (item: CommandItem): item is CommandGroup => "commands" in item;

/** The palette as it opens, with nothing done yet but the app's own `text`. */
export function initialState(text = ""): PaletteState {
	return { text, typed: false, pages: [], heard: false };
}

/** The page behind `row`. Its commands are copied, so a later change to them never reaches it. */
export function pageOf({ key, option }: PaletteRow): PalettePage {
	const items = (option.page ?? []).map((item) =>
		isGroup(item)
			? { ...item, commands: item.commands.map((command) => ({ ...command })) }
			: { ...item },
	);
	return { key, title: option.label, items };
}

function sectionsOf(items: Array<CommandItem>, id: string): Array<PaletteSection> {
	const list = items.map((item): ListboxItem =>
		isGroup(item) ? { label: item.label, options: item.commands } : item,
	);
	return listboxSections(list, id).flatMap((section, index) =>
		section.separator
			? []
			: {
					key: `section-${index}`,
					label: section.label,
					id: section.id,
					rows: section.rows.map((row) => ({
						...row,
						key: `${section.label ?? ""}\n${row.option.value}`,
					})),
				},
	);
}

/** What the palette shows now. It's worked out from the text, so `Enter` runs what matches all of it. */
export function paletteView(settings: PaletteSettings, state: PaletteState): PaletteView {
	const page = state.pages.at(-1);
	const query = tidy(state.text);
	// A page has all of its commands from the start, so the palette always filters it.
	const filters = settings.filter || page !== undefined;
	const { resultsFor } = settings;
	const current = filters || (resultsFor !== undefined && tidy(resultsFor) === query);
	// The commands on screen are the results for other text, with better ones on their way.
	const stale = !current && query !== "" && resultsFor !== undefined;
	const loading = settings.loading && page === undefined;

	const everything = sectionsOf(page?.items ?? settings.commands, settings.id);
	const sections = query && filters ? search(everything, query) : everything;
	const rows = sections.flatMap((section) => section.rows);

	const { moved } = state;
	let active: PaletteRow | undefined;
	if (moved?.query === query) {
		active = rows.find((row) => row.key === moved.key && !row.option.disabled);
	} else if (state.typed && query && current) {
		active = rows.find((row) => !row.option.disabled);
	}

	let message = "";
	if (loading || (stale && rows.length === 0)) message = settings.loadingLabel;
	else if (rows.length === 0) message = settings.emptyLabel;

	let status = "";
	if (loading) {
		status = settings.loadingLabel;
	} else if (!stale) {
		// A command in two groups counts once.
		const count = new Set(rows.map((row) => row.option.value)).size;
		const template = count === 1 ? settings.resultLabel : settings.resultsLabel;
		status = count ? fillLabel(template, "count", String(count)) : settings.emptyLabel;
	}
	return { heading: page?.title ?? settings.title, sections, rows, active, message, status };
}
