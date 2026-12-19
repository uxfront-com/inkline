// The lists the Select's examples pick from, the same as the Open Components Select page's.
import type { SelectItem } from "../types.ts";

/** The list most of the examples pick from. */
export const countries: Array<SelectItem> = [
	{ value: "fr", label: "France" },
	{ value: "de", label: "Germany" },
	{ value: "es", label: "Spain" },
	{ value: "nz", label: "New Zealand" },
	{ value: "pt", label: "Portugal" },
];

/** A list with groups and a separator, for the examples that show them. */
export const destinations: Array<SelectItem> = [
	{
		label: "Europe",
		options: [
			{ value: "fr", label: "France" },
			{ value: "es", label: "Spain" },
		],
	},
	{ separator: true },
	{
		label: "Oceania",
		options: [
			{ value: "nz", label: "New Zealand" },
			{ value: "au", label: "Australia", disabled: true },
		],
	},
];

/** Issue labels, for the example that shows each option's icon. */
export const labels: Array<SelectItem> = [
	{ value: "bug", label: "Bug" },
	{ value: "feature", label: "Feature" },
	{ value: "docs", label: "Docs" },
	{ value: "question", label: "Question" },
];
