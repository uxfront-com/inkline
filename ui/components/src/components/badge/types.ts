import type { BadgeRecipeProps } from "../../recipes.ts";

// `color`, `variant` and `size` take the recipe's values. The headless badge shows them as
// `data-color`, `data-variant` and `data-size`, and renders nothing for one that's unset.
export interface BadgeBaseProps extends Pick<BadgeRecipeProps, "color" | "variant" | "size"> {
	/** The visible text, when it's plain text. The default slot takes its place. */
	label?: string;
	/**
	 * What screen readers read in place of the visible text, as a whole phrase, like
	 * `"3 unread messages"` for a "3". Inside a button or a link, start it with the visible text.
	 */
	accessibleLabel?: string;
	/** Shows only the leading icon. The label is hidden from view, and still read, so give it one. */
	iconOnly?: boolean;
}

export type BadgeProps = BadgeBaseProps;
