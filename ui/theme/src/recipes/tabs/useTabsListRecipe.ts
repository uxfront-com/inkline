import { createUseRecipe } from "@styleframe/theme";

import { tabsPalettes, tabsSizeValues } from "./tabsLook";

/**
 * Tabs list recipe — the bar (`role="tablist"`) that holds the triggers. The
 * `orientation` axis flips the flex direction (row when horizontal, column
 * when vertical). Each `variant` paints a different track:
 *  - `line` → a thin rule along the active edge (bottom when horizontal, the
 *    inline end when vertical, so it mirrors in right-to-left languages); the
 *    color is set per `color` so light/dark stay fixed.
 *  - `pill` → a filled, rounded, padded segmented container.
 *  - `soft` → no track; spacing only.
 *
 * The track color is written on both candidate edges (bottom + inline end); only
 * the edge that the orientation compounds give a width to is actually visible.
 * A horizontal list wraps onto more rows, so every tab stays in sight.
 */
export const useTabsListRecipe = createUseRecipe("tabs-list", {
	base: {
		display: "flex",
	},
	variants: {
		color: {
			light: {},
			dark: {},
			neutral: {},
		},
		variant: {
			line: {},
			pill: {
				borderRadius: "@border-radius.lg",
				paddingTop: "@0.25",
				paddingBottom: "@0.25",
				paddingLeft: "@0.25",
				paddingRight: "@0.25",
			},
			soft: {},
		},
		size: {
			sm: { gap: `@${tabsSizeValues.sm.listGap}` },
			md: { gap: `@${tabsSizeValues.md.listGap}` },
			lg: { gap: `@${tabsSizeValues.lg.listGap}` },
		},
		orientation: {
			horizontal: {
				flexDirection: "row",
				flexWrap: "wrap",
				alignItems: "center",
			},
			vertical: {
				flexDirection: "column",
				alignItems: "stretch",
				// As wide as its labels, which wrap once they'd take more than half the row.
				flexShrink: "0",
				maxWidth: "50%",
			},
		},
	},
	compoundVariants: [
		// Line track color (light/dark fixed, neutral adaptive). Painted on both
		// candidate edges; the orientation compounds below decide which is shown.
		...tabsPalettes.map(({ color, light, dark }) => ({
			match: { color, variant: "line" as const },
			css: {
				borderBottomColor: light.line,
				borderInlineEndColor: light.line,
				"&:dark": {
					borderBottomColor: dark.line,
					borderInlineEndColor: dark.line,
				},
			},
		})),

		// Pill track background (light/dark fixed, neutral adaptive).
		...tabsPalettes.map(({ color, light, dark }) => ({
			match: { color, variant: "pill" as const },
			css: {
				background: light.track,
				"&:dark": { background: dark.track },
			},
		})),

		// Line track edge — width/style only; the color comes from the color
		// compounds above.
		{
			match: { variant: "line" as const, orientation: "horizontal" as const },
			css: {
				borderBottomWidth: "@border-width.thin",
				borderBottomStyle: "@border-style.solid",
			},
		},
		{
			match: { variant: "line" as const, orientation: "vertical" as const },
			css: {
				borderInlineEndWidth: "@border-width.thin",
				borderInlineEndStyle: "@border-style.solid",
			},
		},
	],
	defaultVariants: {
		color: "neutral",
		variant: "line",
		size: "md",
		orientation: "horizontal",
	},
});
