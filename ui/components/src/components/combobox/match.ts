// What a Combobox makes of what people typed, with no framework and no page in it: which options
// match, which one the text names and what the panel shows. The markup and `layer.ts` both ask here,
// so the list people see and the one the keys move through can't differ.
import type { ListboxRow, ListboxSection } from "../../list/listbox";
import type { SelectItem, SelectOption } from "../select/types.ts";
import { flatOptions, pickedOptions } from "../select/value";

/** The highlight's index while it's on the create option, which has no place in `options`. */
export const CREATE_INDEX = -2;

/**
 * The marks NFD splits off a letter in the Latin, Greek and Cyrillic alphabets. Other marks stay,
 * since they're vowels in scripts like Devanagari and Thai, where dropping one makes another word.
 */
const ACCENTS = /[̀-ͯ]|[᪰-᫿]|[᷀-᷿]|[⃐-⃿]|[︠-︯]/g;

/** Text without its case and accents, so "zur" finds "Zürich". */
export function fold(text: string): string {
	return text.normalize("NFD").replaceAll(ACCENTS, "").toLocaleLowerCase();
}

/** Whether any part of `label` is `query`, ignoring case and accents. */
export function matches(label: string, query: string): boolean {
	return fold(label).includes(fold(query));
}

/** Whether two values hold the same ones, in any order. */
export function sameValues(a: Array<string>, b: Array<string>): boolean {
	return a.length === b.length && a.every((value) => b.includes(value));
}

/** Whether two lists hold the same options, by value and label, in the same order. */
export function sameOptions(a: Array<SelectOption>, b: Array<SelectOption>): boolean {
	return (
		a.length === b.length &&
		a.every((option, index) => option.value === b[index]?.value && option.label === b[index].label)
	);
}

/**
 * The options behind `values`, in the list's order, which is the order they submit in, then the values
 * that are no option. One in `known` keeps its label, and any other stays only where `keepsText` lets
 * people type a value of their own.
 */
export function resolveValues(
	items: Array<SelectItem>,
	values: Array<string>,
	keepsText: boolean,
	known: Array<SelectOption>,
): Array<SelectOption> {
	const options = pickedOptions(items, values);
	const others = values.filter(
		(value) => value !== "" && !options.some((option) => option.value === value),
	);
	return [
		...options,
		...others.flatMap((value) => {
			const option = known.find((each) => each.value === value);
			if (option) {
				return [option];
			}
			return keepsText ? [{ value, label: value }] : [];
		}),
	];
}

/** What the text field shows while people aren't typing. Several values show as tags instead. */
export function displayText(picked: Array<SelectOption>, multiple: boolean): string {
	return multiple ? "" : (picked[0]?.label ?? "");
}

/**
 * What people typed, or `""` while the field shows its value's label, so a panel that opens on a
 * picked value shows every option.
 */
export function queryOf(text: string, display: string): string {
	return text === display ? "" : text.trim();
}

/** The option whose label is `text`, ignoring case and accents, that people can pick. */
export function optionNamed(items: Array<SelectItem>, text: string): SelectOption | undefined {
	const name = fold(text);
	return flatOptions(items).find((option) => !option.disabled && fold(option.label) === name);
}

/** Whether `text` is an option's value, which would submit as that option. */
export function isOptionValue(items: Array<SelectItem>, text: string): boolean {
	return flatOptions(items).some((option) => option.value === text);
}

/** Whether a picked value is text of people's own, which is its own label and in no list. */
export function isOwnText(items: Array<SelectItem>, picked: SelectOption | undefined): boolean {
	return !!picked && picked.label === picked.value && !isOptionValue(items, picked.value);
}

/**
 * The text the create option adds, or `""` for no create option: `query`, unless it already names an
 * option, is an option's value or is picked.
 */
export function creatableText(
	items: Array<SelectItem>,
	picked: Array<SelectOption>,
	query: string,
	creatable: boolean,
): string {
	const taken =
		!creatable ||
		optionNamed(items, query) !== undefined ||
		isOptionValue(items, query) ||
		picked.some((option) => option.value === query);
	return taken ? "" : query;
}

/** A section the panel shows, with a key that stays the same as others come and go. */
export type VisibleSection = ListboxSection & { key: string };

/**
 * The sections with an option that matches `query`, each with only those, or all of them for `""`.
 * Every row keeps the id it has in the whole list. A separator stays only between two sections.
 */
export function visibleSections(
	sections: Array<ListboxSection>,
	query: string,
): Array<VisibleSection> {
	const found: Array<VisibleSection> = [];
	// Held back until something follows it, so none is first, last or next to another.
	let separator: VisibleSection | undefined;
	for (const [index, section] of sections.entries()) {
		const key = `section-${index}`;
		if (!query) {
			found.push({ ...section, key });
			continue;
		}
		if (section.separator) {
			separator = found.length > 0 ? { ...section, key } : undefined;
			continue;
		}
		const rows = section.rows.filter((row) => matches(row.option.label, query));
		if (rows.length === 0) {
			continue;
		}
		if (separator) {
			found.push(separator);
			separator = undefined;
		}
		found.push({ ...section, rows, key });
	}
	return found;
}

/** A section's rows, and none for a separator. */
export function rowsOf(section: VisibleSection): Array<ListboxRow> {
	return section.separator ? [] : section.rows;
}
