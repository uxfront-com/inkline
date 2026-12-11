import { createUseRecipe } from "@styleframe/theme";

/**
 * Spinner circle recipe.
 * Styles the SVG spinner element with rotation animation and size variants.
 * With reduced motion it pulses instead of turning. A lone `<circle>` inside
 * it draws a growing arc. The Open Components Spinner's markup, a track and an
 * indicator, draws itself with its attributes, and turns with the `<svg>`.
 * Its `inherit` size is `--spinner--size`, `1em` unless a class sets another.
 */
export const useSpinnerCircleRecipe = createUseRecipe(
	"spinner-circle",
	{
		base: {
			flexShrink: "0",
			animationName: "spinner-rotate",
			animationDuration: "1.2s",
			animationTimingFunction: "linear",
			animationIterationCount: "infinite",
			transformOrigin: "center center",
			// The duration and the iteration count are important: the sanitize
			// preset stops every animation under reduced motion, and the pulse
			// has to keep going to show that something's happening.
			"&:motion-reduce": {
				animationName: "spinner-pulse",
				animationDuration: "1.6s !important",
				animationTimingFunction: "@easing.ease-in-out",
				animationIterationCount: "infinite !important",
			},
		},
		variants: {
			size: {
				auto: {
					width: "100%",
					height: "100%",
				},
				sm: {
					width: "@2",
					height: "@2",
				},
				md: {
					width: "@3",
					height: "@3",
				},
				lg: {
					width: "@4",
					height: "@4",
				},
				inherit: {
					width: "@spinner.size",
					height: "@spinner.size",
				},
			},
		},
		defaultVariants: {
			size: "md",
		},
	},
	(s) => {
		// The size of the text around it, like an icon, unless a class on the
		// spinner or around it sets another. A custom property inherits as
		// written, so `1em` is the spinner's own font size wherever it sits.
		s.variable("spinner.size", "1em", { default: true });

		s.keyframes("spinner-rotate", {
			"100%": {
				transform: "rotate(360deg)",
			},
		});

		s.keyframes("spinner-dash", {
			"0%": {
				strokeDasharray: "1, 200",
				strokeDashoffset: "0",
			},
			"50%": {
				strokeDasharray: "89, 200",
				strokeDashoffset: "-35px",
			},
			"100%": {
				strokeDasharray: "89, 200",
				strokeDashoffset: "-124px",
			},
		});

		s.keyframes("spinner-pulse", {
			"50%": {
				opacity: "0.4",
			},
		});

		// The growing arc, on a lone `<circle>`. The Open Components Spinner's track is a circle too, and
		// it draws itself with its own attributes, under the indicator, so this leaves it alone.
		s.selector('.spinner-circle circle:not([data-slot="track"])', {
			stroke: "currentColor",
			fill: "none",
			strokeWidth: "4",
			strokeDasharray: "89, 200",
			strokeDashoffset: "-35px",
			animationName: "spinner-dash",
			animationDuration: "1.2s",
			animationTimingFunction: "linear",
			animationIterationCount: "infinite",
			strokeLinecap: "round",
			// The arc stops growing and shrinking too, so nothing moves.
			"@media (prefers-reduced-motion: reduce)": {
				animationName: "none",
			},
		});
	},
);
