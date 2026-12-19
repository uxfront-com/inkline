import { createMenuLabelRecipe } from "./createMenuRecipe";

/**
 * Dropdown Menu label recipe for group headings inside a Dropdown Menu panel.
 * Supports color (light, dark, neutral) and size axes — no variant axis.
 *
 * In a menu with a checkbox or radio item, a heading starts where the items' labels do, after
 * the space their mark takes.
 *
 * Built on the shared menu-surface builder (see `createMenuRecipe.ts`).
 */
export const useDropdownMenuLabelRecipe = createMenuLabelRecipe("dropdown-menu-label", {}, (s) => {
	s.selector(
		'.dropdown-menu:has([role="menuitemcheckbox"], [role="menuitemradio"]) .dropdown-menu-label',
		{
			// The item's padding, its mark and the gap after it, at the default size.
			paddingInlineStart: "calc(var(--spacing) * 1.125 + 1rem)",
		},
	);
});
