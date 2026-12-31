import type { FamilyLists } from "../../../scripts/families.ts";

export default {
	// Its root wears the Select's, so `inkline add combobox` copies the file that registers it too.
	recipes: { ICombobox: ["ISelect"] },
} satisfies FamilyLists;
