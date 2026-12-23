import { createUseRecipe } from "@styleframe/theme";

const colors = ["primary", "secondary", "success", "info", "error"] as const;

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

const sizeTokenMap: Record<string, string> = {
	xs: "@0.25",
	sm: "@0.375",
	md: "@0.5",
	lg: "@0.75",
	xl: "@1",
};

const FORCED_COLORS = "@media (forced-colors: active)";
const REDUCED_MOTION = "@media (prefers-reduced-motion: reduce)";

/**
 * Progress track recipe with non-semantic color variants.
 * Provides the neutral background container for the progress bar fill.
 */
export const useProgressRecipe = createUseRecipe(
	"progress",
	{
		base: {
			display: "flex",
			overflow: "hidden",
			borderRadius: "@border-radius.md",
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			orientation: {
				horizontal: {
					width: "100%",
				},
				vertical: {
					flexDirection: "column-reverse",
					height: "100%",
				},
			},
			size: {
				xs: {
					height: "@0.25",
					borderRadius: "@border-radius.sm",
				},
				sm: {
					height: "@0.375",
					borderRadius: "@border-radius.sm",
				},
				md: {
					height: "@0.5",
					borderRadius: "@border-radius.md",
				},
				lg: {
					height: "@0.75",
					borderRadius: "@border-radius.md",
				},
				xl: {
					height: "@1",
					borderRadius: "@border-radius.lg",
				},
			},
		},
		compoundVariants: [
			// Light — fixed across themes
			{
				match: { color: "light" as const },
				css: {
					background: "@color.gray-200",
					"&:dark": {
						background: "@color.gray-200",
					},
				},
			},

			// Dark — fixed across themes
			{
				match: { color: "dark" as const },
				css: {
					background: "@color.gray-800",
					"&:dark": {
						background: "@color.gray-800",
					},
				},
			},

			// Neutral — adaptive (different light/dark values)
			{
				match: { color: "neutral" as const },
				css: {
					background: "@color.gray-200",
					"&:dark": {
						background: "@color.gray-800",
					},
				},
			},

			// Vertical size overrides — swap height to width
			...sizes.map((size) => ({
				match: {
					orientation: "vertical" as const,
					size,
				},
				css: {
					height: "auto",
					width: sizeTokenMap[size],
				},
			})),
		],
		defaultVariants: {
			color: "neutral",
			orientation: "horizontal",
			size: "md",
		},
	},
	(s) => {
		// Forced colors drop the track's background, so it gets an outline, which its `overflow` doesn't clip.
		s.selector(".progress", {
			[FORCED_COLORS]: {
				outline: "1px solid CanvasText",
			},
		});
	},
);

/**
 * Progress bar fill recipe with semantic and non-semantic color variants.
 * Represents the colored fill indicator inside the progress track.
 * Supports orientation, inverted fill direction, and indeterminate animations.
 *
 * Every fill has 3:1 against the default track, in the light theme and the dark one.
 *
 * Inside a track, a fill with `data-slot="indicator"`, as `IProgress` renders it, takes its width
 * from `--progress--value`. With `data-indeterminate` on the track, it's half as wide as the track
 * and travels along it.
 */
export const useProgressBarRecipe = createUseRecipe(
	"progress-bar",
	{
		base: {
			borderRadius: "@border-radius.md",
			transitionTimingFunction: "@easing.ease-in-out",
			transitionDuration: "300ms",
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
					transitionProperty: "width",
				},
				vertical: {
					width: "100%",
					transitionProperty: "height",
				},
			},
			inverted: {
				true: {},
				false: {},
			},
			animation: {
				none: {},
				carousel: {
					animationName: "progress-carousel",
					animationDuration: "1.5s",
					animationTimingFunction: "linear",
					animationIterationCount: "infinite",
				},
				"carousel-inverse": {
					animationName: "progress-carousel-inverse",
					animationDuration: "1.5s",
					animationTimingFunction: "linear",
					animationIterationCount: "infinite",
				},
				swing: {
					animationName: "progress-swing",
					animationDuration: "2s",
					animationTimingFunction: "@easing.ease-in-out",
					animationIterationCount: "infinite",
				},
				elastic: {
					animationName: "progress-elastic",
					animationDuration: "2s",
					animationTimingFunction: "@easing.ease-in-out",
					animationIterationCount: "infinite",
				},
			},
			size: {
				xs: {
					borderRadius: "@border-radius.sm",
				},
				sm: {
					borderRadius: "@border-radius.sm",
				},
				md: {
					borderRadius: "@border-radius.md",
				},
				lg: {
					borderRadius: "@border-radius.md",
				},
				xl: {
					borderRadius: "@border-radius.lg",
				},
			},
		},
		compoundVariants: [
			// Semantic colors (dynamic)
			...colors.flatMap((color) => [
				{
					match: { color },
					css: {
						background: `@color.${color}`,
					},
				},
			]),

			// Warning — the theme's amber is too faint on a light track, so the light theme takes a darker one
			{
				match: { color: "warning" as const },
				css: {
					background: "@color.warning-550",
					"&:dark": {
						background: "@color.warning",
					},
				},
			},

			// Light, neutral and dark — three grays from the lightest to the darkest in each theme
			{
				match: { color: "light" as const },
				css: {
					background: "@color.gray-500",
					"&:dark": {
						background: "@color.gray-300",
					},
				},
			},
			{
				match: { color: "dark" as const },
				css: {
					background: "@color.gray-700",
					"&:dark": {
						background: "@color.gray-500",
					},
				},
			},
			{
				match: { color: "neutral" as const },
				css: {
					background: "@color.gray-600",
					"&:dark": {
						background: "@color.gray-400",
					},
				},
			},

			// Inverted × orientation
			{
				match: {
					inverted: "true" as const,
					orientation: "horizontal" as const,
				},
				css: {
					marginInlineStart: "auto",
				},
			},
			{
				match: {
					inverted: "true" as const,
					orientation: "vertical" as const,
				},
				css: {
					marginBottom: "auto",
				},
			},

			// Vertical animation overrides
			{
				match: {
					animation: "carousel" as const,
					orientation: "vertical" as const,
				},
				css: {
					animationName: "progress-carousel-vertical",
				},
			},
			{
				match: {
					animation: "carousel-inverse" as const,
					orientation: "vertical" as const,
				},
				css: {
					animationName: "progress-carousel-inverse-vertical",
				},
			},
			{
				match: {
					animation: "swing" as const,
					orientation: "vertical" as const,
				},
				css: {
					animationName: "progress-swing-vertical",
				},
			},
			{
				match: {
					animation: "elastic" as const,
					orientation: "vertical" as const,
				},
				css: {
					animationName: "progress-elastic-vertical",
				},
			},
		],
		defaultVariants: {
			color: "primary",
			orientation: "horizontal",
			inverted: "false",
			animation: "none",
			size: "md",
		},
	},
	(s) => {
		// Which way the horizontal animations travel: `1` to the right, `-1` to the left. It inherits
		// from the closest `dir`, so a bar mirrors in a right-to-left part of a left-to-right page, and
		// the other way around. `:dir()` won't do: a build can turn it into a list of `:lang()`s, which
		// `dir` alone doesn't match.
		s.selector('[dir="ltr"]', { "--progress--direction": "1" });
		s.selector('[dir="rtl"]', { "--progress--direction": "-1" });

		// Horizontal keyframes
		s.keyframes("progress-carousel", {
			"0%": { transform: "translateX(calc(var(--progress--direction, 1) * -100%))" },
			"100%": { transform: "translateX(calc(var(--progress--direction, 1) * 200%))" },
		});
		s.keyframes("progress-carousel-inverse", {
			"0%": { transform: "translateX(calc(var(--progress--direction, 1) * 200%))" },
			"100%": { transform: "translateX(calc(var(--progress--direction, 1) * -100%))" },
		});
		s.keyframes("progress-swing", {
			"0%": { transform: "translateX(calc(var(--progress--direction, 1) * -100%))" },
			"50%": { transform: "translateX(calc(var(--progress--direction, 1) * 200%))" },
			"100%": { transform: "translateX(calc(var(--progress--direction, 1) * -100%))" },
		});
		s.keyframes("progress-elastic", {
			"0%": { transform: "translateX(calc(var(--progress--direction, 1) * -100%)) scaleX(0.5)" },
			"25%": { transform: "translateX(calc(var(--progress--direction, 1) * 50%)) scaleX(1)" },
			"50%": { transform: "translateX(calc(var(--progress--direction, 1) * 200%)) scaleX(0.5)" },
			"75%": { transform: "translateX(calc(var(--progress--direction, 1) * 50%)) scaleX(1)" },
			"100%": { transform: "translateX(calc(var(--progress--direction, 1) * -100%)) scaleX(0.5)" },
		});

		// Vertical keyframes
		s.keyframes("progress-carousel-vertical", {
			"0%": { transform: "translateY(200%)" },
			"100%": { transform: "translateY(-100%)" },
		});
		s.keyframes("progress-carousel-inverse-vertical", {
			"0%": { transform: "translateY(-100%)" },
			"100%": { transform: "translateY(200%)" },
		});
		s.keyframes("progress-swing-vertical", {
			"0%": { transform: "translateY(200%)" },
			"50%": { transform: "translateY(-100%)" },
			"100%": { transform: "translateY(200%)" },
		});
		s.keyframes("progress-elastic-vertical", {
			"0%": { transform: "translateY(200%) scaleY(0.5)" },
			"25%": { transform: "translateY(50%) scaleY(1)" },
			"50%": { transform: "translateY(-100%) scaleY(0.5)" },
			"75%": { transform: "translateY(50%) scaleY(1)" },
			"100%": { transform: "translateY(200%) scaleY(0.5)" },
		});

		// The pulse of an unknown length under reduced motion.
		s.keyframes("progress-fade", {
			"50%": { opacity: "0.4" },
		});

		// Only the `data-slot` takes these widths, so a fill of your own stays the size you give it.
		s.selector('.progress .progress-bar[data-slot="indicator"]', {
			width: "var(--progress--value)",
		});
		s.selector('.progress[data-indeterminate] .progress-bar[data-slot="indicator"]', {
			width: "50%",
		});
		// An unknown length travels along the track, unless the `animation` axis picks another movement:
		// this has no specificity, so any class wins.
		s.selector(':where(.progress[data-indeterminate] .progress-bar[data-slot="indicator"])', {
			animationName: "progress-carousel",
			animationDuration: "1.5s",
			animationTimingFunction: "linear",
			animationIterationCount: "infinite",
		});

		// With reduced motion nothing travels. A fill that stands still partway would look like a
		// value, so an unknown length fills the track and fades in place.
		s.selector(".progress .progress-bar", {
			[REDUCED_MOTION]: {
				transitionDuration: "0s",
			},
		});
		s.selector('.progress[data-indeterminate] .progress-bar[data-slot="indicator"]', {
			[REDUCED_MOTION]: {
				width: "100%",
				animationName: "progress-fade",
				animationTimingFunction: "ease-in-out",
			},
		});
		// These two are important, since the sanitize preset stops every animation under reduced
		// motion, and the fade has to keep going to show that something's happening.
		s.selector(
			':where(.progress[data-indeterminate]) .progress-bar:where([data-slot="indicator"])',
			{
				[REDUCED_MOTION]: {
					animationDuration: "1.6s !important",
					animationIterationCount: "infinite !important",
				},
			},
		);

		// Forced colors drop the fill's background too, and a system color stays. It's important, since
		// the colors of a dark theme are as specific as this and come later.
		s.selector(".progress .progress-bar", {
			[FORCED_COLORS]: {
				background: "Highlight !important",
			},
		});
	},
);
