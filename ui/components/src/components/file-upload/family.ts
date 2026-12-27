import type { FamilyLists } from "../../../scripts/families.ts";

export default {
	functions: [{ module: "files", values: ["fileOf"], types: [] }],
	types: ["FileUploadItem", "FileUploadLabels"],
	// For the headless Buttons and Progress in it.
	recipes: { IFileUpload: ["IButton", "IProgress"] },
} satisfies FamilyLists;
