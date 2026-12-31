import type { FamilyLists } from "../../../scripts/families.ts";

export default {
	functions: [{ module: "confirm", values: ["confirmDialog"], types: ["ConfirmDialogOptions"] }],
	// For the headless Dialog, Buttons, Spinner and Alert in it.
	recipes: { IConfirmDialog: ["IDialog", "IButton", "ISpinner", "IAlert"] },
} satisfies FamilyLists;
