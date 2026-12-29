// The rows of a list of options people pick from, with the ids their markup needs, and how a highlight
// moves through them. It knows nothing about the component that draws the list, so the Select and the
// Combobox each draw their own, and move the highlight with the keys their standard gives them.

/** One option people can pick. */
export interface ListboxOption {
	/** What a form submits, unique in the list. */
	value: string;
	/** The text people read, and what typing searches. */
	label: string;
	/** Keeps it in the list, where people can't pick it, and the highlight skips it. */
	disabled?: boolean;
}

/** A heading over some of the options. */
export interface ListboxGroup {
	label: string;
	options: Array<ListboxOption>;
}

/** A rule between options or groups. */
export interface ListboxSeparator {
	separator: true;
}

/** What a list holds: options, groups and separators, in order. */
export type ListboxItem = ListboxOption | ListboxGroup | ListboxSeparator;

/** An option with its id, and the index of the section it's in. */
export interface ListboxRow {
	option: ListboxOption;
	/** `<base>-option-<n>`, where `n` is its place among every option in the list. */
	id: string;
	group: number;
}

/**
 * A run of the list as its markup draws it: a separator, a group with its heading's id, or the options
 * between them that are in no group.
 */
export type ListboxSection =
	| { separator: true; label?: undefined; id?: undefined }
	| { separator?: undefined; label: string; id: string; rows: Array<ListboxRow> }
	| { separator?: undefined; label?: undefined; id?: undefined; rows: Array<ListboxRow> };

const isSeparator = (item: ListboxItem): item is ListboxSeparator => "separator" in item;
const isGroup = (item: ListboxItem): item is ListboxGroup => "options" in item;

/**
 * The list as the sections its markup draws, each option with its id. The ids come from `base`, the
 * control's `id` or `name`, and the positions, so they're the same on the server and in the browser.
 */
export function listboxSections(items: Array<ListboxItem>, base: string): Array<ListboxSection> {
	const sections: Array<ListboxSection> = [];
	let count = 0;
	const row = (option: ListboxOption, group: number): ListboxRow => ({
		option,
		id: `${base}-option-${count++}`,
		group,
	});
	for (const item of items) {
		const index = sections.length;
		if (isSeparator(item)) {
			sections.push({ separator: true });
		} else if (isGroup(item)) {
			sections.push({
				label: item.label,
				id: `${base}-group-${index}`,
				rows: item.options.map((option) => row(option, index)),
			});
		} else {
			const last = sections.at(-1);
			if (last && !last.separator && last.label === undefined) {
				last.rows.push(row(item, index - 1));
			} else {
				sections.push({ rows: [row(item, index)] });
			}
		}
	}
	return sections;
}

/** Each option in order, with its id, `<base>-option-<n>`, and its section's index. */
export function listboxRows(items: Array<ListboxItem>, base: string): Array<ListboxRow> {
	return listboxSections(items, base).flatMap((section) => (section.separator ? [] : section.rows));
}

/** The next enabled row from `from`, one way, or `undefined` at the end. */
function nextEnabled(
	rows: Array<{ option: ListboxOption }>,
	from: number,
	by: number,
): number | undefined {
	for (let index = from + by; index >= 0 && index < rows.length; index += by) {
		if (!rows[index]?.option.disabled) {
			return index;
		}
	}
	return undefined;
}

/**
 * The enabled row `step` rows from `from`, skipping disabled ones and stopping at the ends, since a
 * listbox doesn't wrap. With no `from`, it counts from before the first row, or after the last for a
 * negative `step`, so `1` is the first enabled row and `-1` the last. `undefined` when there's none.
 */
export function moveHighlight(
	rows: Array<{ option: ListboxOption }>,
	from: number | undefined,
	step: number,
): number | undefined {
	const by = Math.sign(step);
	let at = from ?? (by > 0 ? -1 : rows.length);
	let found = from;
	for (let moved = 0; moved < Math.abs(step); moved++) {
		const next = nextEnabled(rows, at, by);
		if (next === undefined) {
			break;
		}
		at = next;
		found = next;
	}
	return found;
}
