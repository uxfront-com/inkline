import type { FamilyLists } from "../../../scripts/families.ts";

export default {
	functions: [
		{
			module: "toast",
			values: ["toast"],
			types: ["ToastAction", "ToastHandle", "ToastOptions", "ToastType"],
		},
	],
} satisfies FamilyLists;
