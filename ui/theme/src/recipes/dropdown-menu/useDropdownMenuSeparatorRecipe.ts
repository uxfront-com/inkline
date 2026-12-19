import { createMenuSeparatorRecipe } from "./createMenuRecipe";

/**
 * Dropdown Menu separator recipe for visual dividers between item groups.
 * Supports color (light, dark, neutral) — no variant or size axis.
 *
 * With more contrast it's drawn in the text color, and in forced colors as a border, since a
 * background would be dropped.
 *
 * Built on the shared menu-surface builder (see `createMenuRecipe.ts`).
 */
export const useDropdownMenuSeparatorRecipe = createMenuSeparatorRecipe(
	"dropdown-menu-separator",
	{},
	(s) => {
		s.selector(".dropdown-menu-separator", {
			flex: "none",
			"@media (prefers-contrast: more)": {
				background: "currentColor",
			},
			"@media (forced-colors: active)": {
				borderTop: "1px solid CanvasText",
			},
		});
	},
);
