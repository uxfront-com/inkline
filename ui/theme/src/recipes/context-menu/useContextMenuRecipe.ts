import type { Styleframe } from "@styleframe/core";

import { createMenuPanelRecipe } from "../dropdown-menu/createMenuRecipe";
import { contextMenuColorNames, contextMenuColors } from "./contextMenuColors";

/** The dark theme, before a selector, as Styleframe's dark modifier writes it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/**
 * Context menu panel recipe for the floating surface opened on right-click.
 * Shares the Dropdown/Select menu surface: a flex-column panel with elevation
 * and the 9 color×variant background combinations. Supports color (light, dark,
 * neutral), variant (solid, soft, subtle), and size axes.
 *
 * Adds a `maxWidth` cap (between the shared `@12` min-width and `@18`) so a long
 * label wraps instead of stretching the menu across the viewport. Pairs with the
 * wrapping rows in `useContextMenuItemRecipe` / `useContextMenuSubTriggerRecipe`.
 *
 * The Context Menu component holds the Dropdown Menu's items, so its panel has the
 * `dropdown-menu` class too. For that panel, the setup sizes it for a script to place
 * at the pointer, and gives the items inside it this family's destructive and shortcut
 * colors. It also marks the thing the menu is open for, by its `data-context-open`.
 *
 * Built on the shared menu-surface builder (see `../dropdown-menu/createMenuRecipe.ts`).
 */
export const useContextMenuRecipe = createMenuPanelRecipe(
	"context-menu",
	{
		base: {
			maxWidth: "@18",
		},
		// A class for each color, which the colors of the items inside read.
		compoundVariants: contextMenuColorNames.map((color) => ({
			match: { color },
			className: `-color-${color}`,
		})),
	},
	(s) => {
		const { selector } = s;

		// A script places it, since there's no trigger to anchor it to. As wide as its items, up to
		// 8px from the screen's edges, and its items scroll past that. The script slides it into view,
		// so it can take more than the half of the screen a menu beside a trigger can. The second
		// selector outweighs the Dropdown Menu's for a menu that's been placed.
		selector(
			".context-menu.dropdown-menu[popover], .context-menu.dropdown-menu[popover][data-side]",
			{
				positionArea: "none",
				positionTryFallbacks: "none",
				width: "max-content",
				maxWidth: "min(var(--dropdown-menu--max-width, 20rem), 100vw - 1rem)",
				maxHeight: "min(var(--dropdown-menu--max-height, 24rem), 100dvh - 1rem)",
				margin: "0",
			},
		);

		for (const color of contextMenuColorNames) {
			const [light, dark] = contextMenuColors[color];
			const panel = `.context-menu.dropdown-menu.-color-${color}`;
			paintItems(s, panel, light);
			if (dark !== light) {
				paintItems(s, `${DARK} ${panel}`, dark);
			}
		}

		// Inside the thing, so nothing around it can clip it, and an outline, which forced colors keep.
		// With no specificity, so a class on the thing can draw it another way.
		selector(":where([data-context-open])", {
			outline: "2px solid var(--color--focus, var(--color--primary))",
			outlineOffset: "-2px",
		});
		// On a touch screen, holding a thing would select its text or, on an iPhone, preview its link,
		// before the menu opens. Only the things, and never the text fields in them.
		selector(":where([data-context-value])", {
			"@media (pointer: coarse)": {
				WebkitTouchCallout: "none",
				WebkitUserSelect: "none",
				userSelect: "none",
			},
		});
		selector(":where([data-context-value]) :where(input, textarea, [contenteditable])", {
			"@media (pointer: coarse)": {
				WebkitUserSelect: "text",
				userSelect: "text",
			},
		});
	},
);

/**
 * Colors the shared items inside a panel. Not in forced colors, where the items set system colors.
 */
function paintItems(
	{ selector }: Styleframe,
	panel: string,
	colors: (typeof contextMenuColors)[keyof typeof contextMenuColors][number],
) {
	const destructive = `${panel} .dropdown-menu-item[data-destructive]`;
	selector(destructive, {
		"@media (forced-colors: none)": { color: `var(--color--${colors.destructive})` },
	});
	selector(`${destructive}:is(:focus, :hover)`, {
		"@media (forced-colors: none)": {
			background: `var(--color--${colors.destructiveHighlighted})`,
		},
	});
	selector(`${destructive}:active`, {
		"@media (forced-colors: none)": { background: `var(--color--${colors.destructivePressed})` },
	});
	selector(`${panel} .dropdown-menu-item > [data-slot="shortcut"]`, {
		"@media (forced-colors: none)": { color: `var(--color--${colors.shortcut})` },
	});
}
