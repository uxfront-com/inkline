import type { FamilyLists } from "../../../scripts/families.ts";

export default {
	types: ["FormError"],
	// For the headless Alert in it.
	recipes: { IForm: ["IAlert"] },
} satisfies FamilyLists;
