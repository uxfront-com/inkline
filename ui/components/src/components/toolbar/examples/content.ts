import type { ToggleGroupOption } from "../../toggle-group/types.ts";

/** The style of a text, for a group with several on. */
export const styles: Array<ToggleGroupOption> = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
];

/** Where a text lines up, for a group with one on. */
export const alignments: Array<ToggleGroupOption> = [
	{ value: "left", label: "Left" },
	{ value: "center", label: "Center" },
	{ value: "right", label: "Right" },
];
