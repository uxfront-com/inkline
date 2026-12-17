import type { PopoverRecipeProps } from "../../recipes.ts";

/**
 * Why the popover closed: people pressed `Escape`, pressed outside it, pressed its close button or its
 * trigger again, or `closed` for anything else, like another popover that opened. It has already closed
 * by the time `close` fires.
 */
export type PopoverCloseReason = "escape" | "outside" | "close-button" | "trigger" | "closed";

export interface PopoverBaseProps {
	/** The popover's `id`, which its trigger's `popovertarget` names. Its title's is `<id>-title`. */
	id: string;
	/** The text that names the popover, like "Filters". Screen readers read it as focus moves in. */
	title: string;
	/** The side of the trigger it opens on. It flips to the opposite side when there's no room. */
	placement?: "top" | "bottom" | "start" | "end";
	/** Draws an arrow that points at the trigger. */
	arrow?: boolean;
	/** The close button's label, which screen readers read and voice control users say. */
	closeLabel?: string;
}

export interface PopoverProps
	extends PopoverBaseProps, Pick<PopoverRecipeProps, "color" | "variant" | "size"> {}
