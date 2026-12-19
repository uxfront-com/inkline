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

/** The path of each label's icon, by its value, for the `icon` slot. */
export const labelIcons: Record<string, string> = {
	bug: "M12 20v-9M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4zM9 7.13V6a3 3 0 1 1 6 0v1.13M6 13H2M22 13h-4M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M3 5c0 2.1 1.6 3.8 3.5 4M17.2 17c2.1.1 3.8 1.9 3.8 4",
	feature:
		"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
	docs: "M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
	question:
		"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01",
};
