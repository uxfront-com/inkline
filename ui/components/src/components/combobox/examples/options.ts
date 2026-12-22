// The lists the Combobox's examples pick from, the same as the Open Components Combobox page's.
import type { SelectItem } from "../../select/types.ts";

/** The Select's groups and labels, so an example of each reads the same. */
export { destinations, labelIcons, labels } from "../../select/examples/options";

/** The list most of the examples search, long enough to type in, and with accents to ignore. */
export const nations: Array<SelectItem> = [
	{ value: "at", label: "Austria" },
	{ value: "be", label: "Belgium" },
	{ value: "ci", label: "Côte d'Ivoire" },
	{ value: "cw", label: "Curaçao" },
	{ value: "dk", label: "Denmark" },
	{ value: "fi", label: "Finland" },
	{ value: "fr", label: "France" },
	{ value: "de", label: "Germany" },
	{ value: "is", label: "Iceland" },
	{ value: "ie", label: "Ireland" },
	{ value: "it", label: "Italy" },
	{ value: "nl", label: "Netherlands" },
	{ value: "nz", label: "New Zealand" },
	{ value: "no", label: "Norway" },
	{ value: "pt", label: "Portugal" },
	{ value: "re", label: "Réunion" },
	{ value: "st", label: "São Tomé and Príncipe" },
	{ value: "es", label: "Spain" },
	{ value: "se", label: "Sweden" },
	{ value: "ch", label: "Switzerland" },
	{ value: "tr", label: "Türkiye" },
	{ value: "gb", label: "United Kingdom" },
];

/** An article's topics, for the example that adds new ones. */
export const topics: Array<SelectItem> = [
	{ value: "accessibility", label: "Accessibility" },
	{ value: "css", label: "CSS" },
	{ value: "design-tokens", label: "Design tokens" },
	{ value: "forms", label: "Forms" },
	{ value: "performance", label: "Performance" },
];
