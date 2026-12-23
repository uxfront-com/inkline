import type { ToggleGroupOption } from "../types.ts";

/** A view, for the examples with one on. */
export const views: Array<ToggleGroupOption> = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board" },
	{ value: "map", label: "Map" },
];

/** The style of a text, for the examples with several on. */
export const styles: Array<ToggleGroupOption> = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
	{ value: "underline", label: "Underline" },
];

/** The path of each icon, by its option's value, from Lucide. */
export const icons: Record<string, string> = {
	list: "M3 5h.01 M3 12h.01 M3 19h.01 M8 5h13 M8 12h13 M8 19h13",
	board: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2 M9 3v18 M15 3v18",
	map: "M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z M15 5.764v15 M9 3.236v15",
	bold: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8",
	italic: "M19 4h-9 M14 20H5 M15 4 9 20",
	underline: "M6 4v6a6 6 0 0 0 12 0V4 M4 20h16",
};
