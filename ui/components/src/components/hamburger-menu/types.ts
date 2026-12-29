import type { HamburgerMenuRecipeProps } from "../../recipes.ts";

export interface HamburgerMenuBaseProps {
	/** The button's name, the same open and closed, since `aria-expanded` says which one it is. `"Menu"` by default. */
	label?: string;
	/** Shows the name beside the bars. */
	showLabel?: boolean;
	/** The older name for `label`, which wins when both are set. */
	ariaLabel?: string;
	/** Id of the region the toggle shows and hides; sets `aria-controls`. */
	ariaControls?: string;
	/** Disables the toggle. */
	disabled?: boolean;
}

// The recipe's `active` axis is left out: it follows the `open` model, never the consumer.
export interface HamburgerMenuProps
	extends HamburgerMenuBaseProps, Pick<HamburgerMenuRecipeProps, "color" | "size" | "animation"> {}
