import { createUseRecipe } from "@styleframe/theme";

import { TABS_MARK_SIZE, tabsPalettes, tabsSizeValues } from "./tabsLook";

/** The recipe's disabled look, for a `disabled` button and an `aria-disabled` link alike. */
const disabled = {
	cursor: "not-allowed",
	opacity: "0.5",
	pointerEvents: "none",
};

/** How far the mark in `pill` and `soft` stays from the tab's sides, past its rounded corners. */
const MARK_INSET = "0.625rem";

/** One size's font size, padding and gap. */
function sizeStyles(size: keyof typeof tabsSizeValues) {
	const { fontSize, paddingBlock, paddingInline, tabGap } = tabsSizeValues[size];
	return {
		fontSize,
		paddingTop: `@${paddingBlock}`,
		paddingBottom: `@${paddingBlock}`,
		paddingLeft: `@${paddingInline}`,
		paddingRight: `@${paddingInline}`,
		gap: `@${tabGap}`,
	};
}

/**
 * Tabs trigger recipe — the individual tab (`role="tab"`), a button or a link.
 * The interactive base (focus-visible ring, disabled dimming) mirrors the button
 * recipe, and `aria-disabled="true"` looks as `:disabled` does. The active tab is
 * matched through the `aria-selected` modifier, so the selected styling stays
 * inline in the compound variants. Each `variant` renders the active state
 * differently:
 *  - `line` → a colored rule on the active edge (bottom when horizontal, the
 *    inline end when vertical), overlapping the list track via a negative margin.
 *  - `pill` → a raised surface (background + shadow), with a mark.
 *  - `soft` → a subtle tinted fill, with a mark.
 *
 * The fills are too pale to tell which tab is open, so `pill` and `soft` draw the
 * mark that does: a line inside the active edge, clear of its corners.
 *
 * Colors are the Container set (light/dark/neutral): light/dark stay fixed
 * across themes, neutral adapts via `&:dark`. The inactive indicator border is
 * transparent and the `&:aria-selected` rule — higher specificity — paints it.
 */
export const useTabsTriggerRecipe = createUseRecipe(
	"tabs-trigger",
	{
		base: {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			fontFamily: "inherit",
			fontWeight: "@font-weight.medium",
			fontSize: "@font-size.sm",
			lineHeight: "@line-height.normal",
			background: "transparent",
			borderWidth: "0",
			borderStyle: "@border-style.solid",
			borderColor: "transparent",
			color: "@color.text",
			cursor: "pointer",
			overflowWrap: "anywhere",
			userSelect: "none",
			textDecoration: "none",
			outline: "none",
			transitionProperty: "color, background-color, border-color, box-shadow",
			transitionTimingFunction: "@easing.ease-in-out",
			transitionDuration: "150ms",
			// A site's own link styles underline a link under the pointer.
			"&:hover": { textDecoration: "none" },
			"&:focus-visible": {
				outlineWidth: "2px",
				outlineStyle: "solid",
				outlineColor: "@color.primary",
				outlineOffset: "2px",
			},
			"&:disabled": disabled,
			"&:aria-disabled": disabled,
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			variant: {
				line: {
					borderRadius: "0",
				},
				pill: {
					borderRadius: "@border-radius.md",
				},
				soft: {
					borderRadius: "@border-radius.md",
				},
			},
			size: {
				sm: sizeStyles("sm"),
				md: sizeStyles("md"),
				lg: sizeStyles("lg"),
			},
			orientation: {
				horizontal: {
					justifyContent: "center",
					textAlign: "center",
				},
				vertical: {
					justifyContent: "flex-start",
					width: "100%",
					textAlign: "start",
				},
			},
		},
		compoundVariants: [
			// What the mark's selectors below find the tab by.
			{ match: { variant: "pill" as const }, className: "-variant-pill" },
			{ match: { variant: "soft" as const }, className: "-variant-soft" },
			{ match: { orientation: "vertical" as const }, className: "-orientation-vertical" },

			// Each color on each variant: light and dark are fixed across themes, and
			// neutral is light in light mode and dark in dark mode.
			...tabsPalettes.map(({ color, light, dark }) => {
				const open = (palette: typeof light) => ({
					color: palette.open,
					borderBottomColor: palette.open,
					borderInlineEndColor: palette.open,
				});
				return {
					match: { color, variant: "line" as const },
					css: {
						color: light.text,
						"&:hover": { color: light.open },
						"&:aria-selected": open(light),
						"&:dark": { color: dark.text },
						"&:dark:hover": { color: dark.open },
						"&:dark:aria-selected": open(dark),
					},
				};
			}),
			...tabsPalettes.map(({ color, light, dark }) => {
				const open = (palette: typeof light) => ({
					background: palette.raised,
					color: palette.open,
					boxShadow: "@box-shadow.sm",
				});
				return {
					match: { color, variant: "pill" as const },
					css: {
						color: light.text,
						"&:hover": { color: light.open },
						"&:aria-selected": open(light),
						"&:dark": { color: dark.text },
						"&:dark:hover": { color: dark.open },
						"&:dark:aria-selected": open(dark),
					},
				};
			}),
			...tabsPalettes.map(({ color, light, dark }) => {
				const tinted = (palette: typeof light) => ({
					color: palette.open,
					background: palette.tint,
				});
				return {
					match: { color, variant: "soft" as const },
					css: {
						color: light.text,
						"&:hover": tinted(light),
						"&:aria-selected": tinted(light),
						"&:dark": { color: dark.text },
						"&:dark:hover": tinted(dark),
						"&:dark:aria-selected": tinted(dark),
					},
				};
			}),

			// --- Line indicator edge: width + overlap; the color is set above. ---
			{
				match: { variant: "line" as const, orientation: "horizontal" as const },
				css: {
					borderBottomWidth: TABS_MARK_SIZE,
					borderBottomColor: "transparent",
					marginBottom: "-1px",
				},
			},
			{
				match: { variant: "line" as const, orientation: "vertical" as const },
				css: {
					borderInlineEndWidth: TABS_MARK_SIZE,
					borderInlineEndColor: "transparent",
					marginInlineEnd: "-1px",
				},
			},
		],
		defaultVariants: {
			color: "neutral",
			variant: "line",
			size: "md",
			orientation: "horizontal",
		},
	},
	({ selector }) => {
		const filled = ".tabs-trigger:is(.-variant-pill, .-variant-soft)";
		selector(filled, { position: "relative" });
		// A border, since forced colors mode drops backgrounds and shadows.
		selector(`${filled}[aria-selected="true"]::after`, {
			content: '""',
			position: "absolute",
			insetBlockEnd: "0",
			insetInline: MARK_INSET,
			borderBlockEnd: `${TABS_MARK_SIZE} solid currentColor`,
			pointerEvents: "none",
		});
		selector(`${filled}.-orientation-vertical[aria-selected="true"]::after`, {
			insetBlock: "0.5rem",
			insetInline: "auto 0",
			borderBlockEnd: "0",
			borderInlineEnd: `${TABS_MARK_SIZE} solid currentColor`,
		});

		// Forced colors mode draws a transparent border too, and gives a link the
		// system's link color. So closed tabs take the page's color, off the list's
		// rule, and the mark stays on the open tab alone. A media query adds no
		// specificity, so these are important: otherwise the classes above win by
		// source order.
		selector(".tabs-trigger", {
			"@media (forced-colors: active)": {
				margin: "0 !important",
				borderColor: "Canvas !important",
				color: "CanvasText !important",
			},
		});
		selector('.tabs-trigger[aria-selected="true"]', {
			"@media (forced-colors: active)": {
				borderColor: "CanvasText !important",
			},
		});
		selector('.tabs-trigger:is(:disabled, [aria-disabled="true"])', {
			"@media (forced-colors: active)": {
				color: "GrayText !important",
				opacity: "1 !important",
			},
		});
		selector(".tabs-trigger:focus-visible", {
			"@media (forced-colors: active)": {
				outlineColor: "Highlight !important",
			},
		});
	},
);
