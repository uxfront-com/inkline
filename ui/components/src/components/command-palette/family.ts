import type { FamilyLists } from "../../../scripts/families.ts";

export default {
	types: ["Command", "CommandGroup"],
	// Its root wears the Dialog's.
	recipes: { ICommandPalette: ["IDialog"] },
} satisfies FamilyLists;
