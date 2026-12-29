// The Select's value and the text it shows, with no framework in it, so the markup reads the same on
// every target, Astro included. Unframework refuses a helper function inside a component's file.
import type { ListboxRow, ListboxSection } from "../../options/listbox";
import type { SelectItem, SelectOption, SelectTagItem } from "./types.ts";

/** How many values the control reads out one by one, before it reads a count instead. */
const SUMMARY_LIMIT = 3;

/** The single value a model holds: the first of an array, or `""` for none. */
export function firstValue(value: string | Array<string> | undefined): string {
	if (value === undefined) {
		return "";
	}
	return typeof value === "string" ? value : (value[0] ?? "");
}

/** Every value a model holds, as an array. An array comes back as it is, so it stays the same one. */
export function allValues(value: string | Array<string> | undefined): Array<string> {
	if (value === undefined) {
		return [];
	}
	return typeof value === "string" ? (value ? [value] : []) : value;
}

/** Every option, in the list's order. */
export function flatOptions(items: Array<SelectItem>): Array<SelectOption> {
	return items.flatMap((item) => {
		if ("separator" in item) {
			return [];
		}
		return "options" in item ? item.options : [item];
	});
}

/**
 * The options that are picked, in the list's order, which is the order a native `<select>` reports
 * and submits them in. A value that's no option is left out.
 */
export function pickedOptions(
	items: Array<SelectItem>,
	values: Array<string>,
): Array<SelectOption> {
	return flatOptions(items).filter((option) => values.includes(option.value));
}

/** `template` with each `{name}` replaced by `text`, like `"Remove {label}"`. */
export function fillLabel(template: string, name: string, text: string): string {
	return template.replaceAll(`{${name}}`, text);
}

/** What the control reads as its value: the labels, or a count past three. */
export function summary(picked: Array<SelectOption>, countLabel: string): string {
	return picked.length > SUMMARY_LIMIT
		? fillLabel(countLabel, "count", String(picked.length))
		: picked.map((option) => option.label).join(", ");
}

/** A section's rows, and none for a separator. */
export function sectionRows(section: ListboxSection): Array<ListboxRow> {
	return section.separator ? [] : section.rows;
}

/**
 * The `<optgroup>`s a native picker draws: every run of options once the list has a group, with its
 * label, or none. Separators are left out, since not every picker draws one.
 */
export function nativeGroups(
	sections: Array<ListboxSection>,
): Array<{ label?: string; rows: Array<ListboxRow> }> {
	const runs = sections.flatMap((section) => (section.separator ? [] : [section]));
	return runs.some((section) => section.label !== undefined) ? runs : [];
}

/** The tags of the picked options, each with its remove button's name. */
export function tagsFor(
	picked: Array<SelectOption>,
	removeLabel: string,
	readonly: boolean,
): Array<SelectTagItem> {
	return picked.map((option) => ({
		option,
		removable: !readonly,
		removeLabel: fillLabel(removeLabel, "label", option.label),
	}));
}
