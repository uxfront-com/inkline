import type { ContextMenuRecipeProps } from "../../recipes.ts";

/**
 * Why the menu closed: people pressed `Escape`, pressed outside it, ran an item, pressed `Tab`, or
 * `closed` for anything else, like the Dialog around it closing. It has already closed by the time
 * `close` fires.
 */
export type ContextMenuCloseReason = "escape" | "outside" | "select" | "tab" | "closed";

export interface ContextMenuBaseProps {
	/** The menu's `id`, which every id inside it starts with. */
	id: string;
	/**
	 * The `id` of the element that holds the things the menu is for, each marked with a
	 * `data-context-value`. It can be the thing itself, like a canvas.
	 */
	area: string;
	/** The menu's name, like "File actions", since no button names it. */
	label: string;
}

export interface ContextMenuProps
	extends ContextMenuBaseProps, Pick<ContextMenuRecipeProps, "color" | "variant" | "size"> {}
