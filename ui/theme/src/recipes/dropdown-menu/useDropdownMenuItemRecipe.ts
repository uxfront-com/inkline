import { createMenuItemRecipe } from "./createMenuRecipe";

/**
 * Dropdown Menu item recipe for clickable menu options inside a Dropdown Menu panel.
 * Supports color (light, dark, neutral), variant (solid, soft, subtle), and size axes.
 * Color and variant should match the parent Dropdown Menu so hover/focus states
 * render coherently against the panel's surface.
 *
 * Built on the shared menu-surface builder (see `createMenuRecipe.ts`).
 */
export const useDropdownMenuItemRecipe = createMenuItemRecipe("dropdown-menu-item");
