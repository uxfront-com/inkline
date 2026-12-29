import type { NavbarRecipeProps } from "../../recipes.ts";

export interface NavbarBaseProps {
	/** `sticky` keeps it at the top as the page scrolls, on a screen that's tall enough for both. */
	position?: "static" | "sticky";
}

// `color` is the recipe's: `neutral` follows the theme, and `light` and `dark` stay so in every theme.
export interface NavbarProps extends NavbarBaseProps, Pick<NavbarRecipeProps, "color"> {}
