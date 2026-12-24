import { createMenuItemRecipe } from "../dropdown-menu/createMenuRecipe";
import { contextMenuColorNames, contextMenuColors } from "./contextMenuColors";

/**
 * Context menu item recipe for clickable rows inside a `.context-menu` panel.
 * Extends the shared menu item with two booleans:
 *
 * - `inset` — adds leading padding so rows without a leading icon align with
 *   checkbox/radio rows that reserve a leading indicator gutter.
 * - `destructive` — recolors the row for high-risk actions (error text + a
 *   red-tinted hover/focus background), layered on top of the surface color so
 *   it wins regardless of the menu's color/variant.
 *
 * The setup callback registers `.context-menu-item-indicator`, the absolutely
 * positioned leading slot that holds the check/dot for checkbox & radio items
 * (pair it with `inset`). Color and variant should match the parent panel.
 *
 * Built on the shared menu-surface builder (see `../dropdown-menu/createMenuRecipe.ts`).
 */
export const useContextMenuItemRecipe = createMenuItemRecipe(
	"context-menu-item",
	{
		base: {
			// Anchor for the absolutely positioned indicator slot.
			position: "relative",
			// Let long labels wrap within the panel's max-width instead of
			// overflowing it (the shared item base sets `white-space: nowrap`).
			whiteSpace: "normal",
		},
		variants: {
			inset: {
				true: {},
				false: {},
			},
			destructive: {
				true: {},
				false: {},
			},
		},
		compoundVariants: [
			// Inset rows reserve a leading gutter so their label aligns with
			// checkbox/radio rows that show an indicator.
			{
				match: { inset: "true" as const },
				css: {
					paddingLeft: "@2",
				},
			},
			// Destructive rows — error text with a red-tinted hover/focus surface, for
			// the panel's own surface. Appended last so they override the
			// color×variant rules.
			...contextMenuColorNames.map((color) => {
				const [light, dark] = contextMenuColors[color];
				return {
					match: { color, destructive: "true" as const },
					css: {
						color: `@color.${light.destructive}`,
						"&:hover": { background: `@color.${light.destructiveHighlighted}` },
						"&:focus": { background: `@color.${light.destructiveHighlighted}` },
						"&:active": { background: `@color.${light.destructivePressed}` },
						"&:dark": { color: `@color.${dark.destructive}` },
						"&:dark:hover": { background: `@color.${dark.destructiveHighlighted}` },
						"&:dark:focus": { background: `@color.${dark.destructiveHighlighted}` },
						"&:dark:active": { background: `@color.${dark.destructivePressed}` },
					},
				};
			}),
		],
		defaultVariants: {
			inset: "false",
			destructive: "false",
		},
	},
	(s) => {
		const { selector } = s;

		// Leading indicator slot for checkbox & radio rows — pinned into the inset
		// gutter and vertically centered, so the check/dot does not affect layout.
		// Uses em units (like `.select-option-check`) so it scales with the row's
		// font size and avoids eager `@`-token resolution inside setup.
		selector(".context-menu-item-indicator", {
			position: "absolute",
			left: "0.5em",
			top: "50%",
			transform: "translateY(-50%)",
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			width: "1em",
			height: "1em",
			pointerEvents: "none",
		});
	},
);
