import { createUseRecipe } from "@styleframe/theme";

const orientations = ["horizontal", "vertical"] as const;

/**
 * Toolbar recipe: a row of tools that wraps onto more rows, or a column as wide as its widest tool. It
 * has one axis, `orientation`. Each tool keeps its own recipe, and the bar draws nothing of its own but
 * the lines between tools, on `.toolbar-separator`.
 *
 * The look comes from three `--toolbar--…` tokens, set on `:where(.toolbar)` at zero specificity, so a
 * class of yours that sets one restyles every separator in the bar.
 */
export const useToolbarRecipe = createUseRecipe(
	"toolbar",
	{
		base: {},
		variants: {
			orientation: {
				horizontal: {},
				vertical: {},
			},
		},
		compoundVariants: orientations.map((orientation) => ({
			match: { orientation },
			className: `-orientation-${orientation}`,
		})),
		defaultVariants: {
			orientation: "horizontal",
		},
	},
	({ selector, variable }) => {
		// Wide enough for a tool's focus ring, so it never runs under the next tool.
		const gap = "0.5rem";
		// 3:1 on the page and on its surface, in both themes.
		const color = "@color.gray-450";
		const thickness = "1px";
		const tokens = {
			gap: variable("toolbar.gap", gap, { default: true }),
			color: variable("toolbar.separator.color", color, { default: true }),
			thickness: variable("toolbar.separator.thickness", thickness, { default: true }),
		};
		selector(":where(.toolbar)", ({ variable }) => {
			variable(tokens.gap, gap);
			variable(tokens.color, color);
			variable(tokens.thickness, thickness);
		});

		// No `overflow`, which would cut a tool's focus ring off at the edge.
		selector(".toolbar", {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			gap: "@toolbar.gap",
			minWidth: "0",
			maxWidth: "100%",
		});
		selector(".toolbar.-orientation-vertical", {
			flexFlow: "column nowrap",
			alignItems: "stretch",
			width: "fit-content",
		});

		// A border, since forced colors mode keeps borders and drops backgrounds. The line runs across
		// the bar, so in a row it's on the start edge, and in a column on top.
		selector(".toolbar-separator", {
			alignSelf: "stretch",
			flexShrink: "0",
			border: "0 solid @toolbar.separator.color",
			borderInlineStartWidth: "@toolbar.separator.thickness",
		});
		selector(".toolbar.-orientation-vertical .toolbar-separator", {
			borderInlineStartWidth: "0",
			borderBlockStartWidth: "@toolbar.separator.thickness",
		});
	},
);
