import { createMenuLabelRecipe } from "./createMenuRecipe";

/**
 * Dropdown Menu label recipe for group headings inside a Dropdown Menu panel.
 * Supports color (light, dark, neutral) and size axes — no variant axis.
 *
 * Built on the shared menu-surface builder (see `createMenuRecipe.ts`).
 */
export const useDropdownMenuLabelRecipe = createMenuLabelRecipe("dropdown-menu-label");
