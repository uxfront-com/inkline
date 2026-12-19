import type { DropdownMenuRecipeProps } from "../../recipes.ts";

/**
 * Why the menu closed: people pressed `Escape`, pressed outside it, ran an item, pressed `Tab`,
 * pressed its trigger again, or `closed` for anything else, like another popover that opened. It
 * has already closed by the time `close` fires.
 */
export type DropdownMenuCloseReason =
	| "escape"
	| "outside"
	| "select"
	| "tab"
	| "trigger"
	| "closed";

export interface DropdownMenuBaseProps {
	/**
	 * The menu's `id`, which its trigger's `popovertarget` names. Every id inside it starts with
	 * it, and a trigger with no `id` of its own gets `<id>-trigger`.
	 */
	id: string;
	/**
	 * The side of the trigger it opens on, lined up with the trigger's start edge. It flips to the
	 * opposite side when there's no room.
	 */
	placement?: "top" | "bottom" | "start" | "end";
}

export interface DropdownMenuProps
	extends DropdownMenuBaseProps, Pick<DropdownMenuRecipeProps, "color" | "variant" | "size"> {}

export interface DropdownMenuItemProps {
	/** Keeps it in the menu, where the arrows and typing still reach it, but it does nothing. */
	disabled?: boolean;
	/** Marks an action that deletes or overwrites, like "Delete file", which is drawn in red. */
	destructive?: boolean;
	/**
	 * The keyboard shortcut that does the same on the page, like "⌘E", shown at its end and read as
	 * its description. The menu doesn't listen for it: the page does.
	 */
	shortcut?: string;
}

export interface DropdownMenuCheckboxItemProps {
	/** Keeps it in the menu, where the arrows and typing still reach it, but it can't change. */
	disabled?: boolean;
	/** The shortcut that toggles it on the page, like "⌘H", read as its description. */
	shortcut?: string;
}

export interface DropdownMenuRadioGroupProps {
	/**
	 * The heading shown over its items, like "Sort by", which names the group, so people hear what
	 * they're choosing.
	 */
	label: string;
}

export interface DropdownMenuRadioItemProps {
	/** The value its group takes when it's checked. */
	value: string;
	/** Keeps it in the menu, where the arrows and typing still reach it, but it can't be checked. */
	disabled?: boolean;
}

export interface DropdownMenuGroupProps {
	/** The heading shown over its items, like "Actions", which names the group. */
	label?: string;
}

/** The look a styled menu gives its items, its group labels and its separators. */
export type DropdownMenuLook = Required<
	Pick<DropdownMenuRecipeProps, "color" | "variant" | "size">
>;
