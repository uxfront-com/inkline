import type { FamilyLists } from "../../../scripts/families.ts";

export default {
	parts: { IToolbar: ["IToolbarSeparator"] },
	// The Toolbar's recipe draws its separator too.
	recipes: { IToolbarSeparator: ["IToolbar"] },
} satisfies FamilyLists;
