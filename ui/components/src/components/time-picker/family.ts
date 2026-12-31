import type { FamilyLists } from "../../../scripts/families.ts";

export default {
	types: ["UnavailableTimes"],
	// Its field wears the Select's and the Combobox's.
	recipes: { ITimePicker: ["ISelect", "ICombobox"] },
} satisfies FamilyLists;
