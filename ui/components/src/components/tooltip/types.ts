import type { TooltipRecipeProps } from "../../recipes.ts";

export interface TooltipBaseProps {
	/**
	 * The `id` of the element the tooltip is about, like a Button's. The tooltip opens on that
	 * element's hover and focus. Render the tooltip right after it.
	 */
	trigger: string;
	/** The text it shows. Plain text only, so there's never anything in it to focus or click. */
	label: string;
	/**
	 * `"description"` adds the text to the trigger's description. `"label"` shows the name the trigger
	 * already has, like an icon-only button's hidden label, and stays hidden from screen readers, so
	 * they don't read it twice.
	 */
	type?: "description" | "label";
	/**
	 * How long the pointer rests on the trigger before the tooltip opens, in milliseconds. Focus opens
	 * it at once.
	 */
	delay?: number;
	/** The side of the trigger it opens on. It flips to the opposite side when there's no room. */
	placement?: "top" | "bottom" | "start" | "end";
	/** Draws an arrow that points at the trigger. */
	arrow?: boolean;
}

export interface TooltipProps
	extends TooltipBaseProps, Pick<TooltipRecipeProps, "color" | "variant" | "size"> {}
