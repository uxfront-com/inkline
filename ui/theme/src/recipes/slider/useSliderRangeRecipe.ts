import { createUseRecipe } from "@styleframe/theme";

const colors = ["primary", "secondary", "success", "info", "error"] as const;

/**
 * Slider range recipe.
 * The colored fill between the start of the track and the thumb. Full palette,
 * mirroring the thumb so the active value reads as a single coloured unit. The
 * fill length is data-driven, so it is set by the consumer, not by this recipe.
 * With `data-slot="fill"`, the root recipe sets it from `--slider--start` and
 * `--slider--end`.
 *
 * Every color has 3:1 against the default track in both themes, since the edge
 * between the two is the value (WCAG 1.4.11). `sliderContrast.test.ts` holds it.
 */
export const useSliderRangeRecipe = createUseRecipe("slider-range", {
	base: {
		borderRadius: "@border-radius.full",
	},
	variants: {
		color: {
			primary: {},
			secondary: {},
			success: {},
			info: {},
			warning: {},
			error: {},
			light: {},
			dark: {},
			neutral: {},
		},
		orientation: {
			horizontal: {
				height: "100%",
			},
			vertical: {
				width: "100%",
			},
		},
	},
	compoundVariants: [
		// Semantic colors (dynamic).
		...colors.flatMap((color) => [
			{
				match: { color },
				css: {
					background: `@color.${color}`,
				},
			},
		]),

		// Warning — the theme's amber is too faint on a light track.
		{
			match: { color: "warning" as const },
			css: {
				background: "@color.warning-550",
				"&:dark": {
					background: "@color.warning",
				},
			},
		},

		// Light — the lightest gray that shows on each theme's track.
		{
			match: { color: "light" as const },
			css: {
				background: "@color.gray-500",
				"&:dark": {
					background: "@color.gray-300",
				},
			},
		},

		// Dark — the darkest gray that shows on each theme's track.
		{
			match: { color: "dark" as const },
			css: {
				background: "@color.gray-700",
				"&:dark": {
					background: "@color.gray-500",
				},
			},
		},

		// Neutral — between the two.
		{
			match: { color: "neutral" as const },
			css: {
				background: "@color.gray-600",
				"&:dark": {
					background: "@color.gray-400",
				},
			},
		},
	],
	defaultVariants: {
		color: "primary",
		orientation: "horizontal",
	},
});
