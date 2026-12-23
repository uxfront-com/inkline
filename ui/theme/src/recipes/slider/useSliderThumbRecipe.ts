import { createUseRecipe } from "@styleframe/theme";

const colors = ["primary", "secondary", "success", "info", "error"] as const;

/**
 * Slider thumb recipe.
 * The draggable handle. Full palette with a contrasting ring, and the
 * interactive focus/hover/active states a keyboard- and pointer-operable
 * control needs. Positioned absolutely by the consumer; this recipe owns the
 * handle's appearance, not its location. With `data-slot="thumb"`, the root
 * recipe places it.
 *
 * The handle or its ring has 3:1 against the page and the default track in both
 * themes (WCAG 1.4.11), so the gray ones take their ring from the fill.
 */
export const useSliderThumbRecipe = createUseRecipe("slider-thumb", {
	base: {
		position: "absolute",
		boxSizing: "border-box",
		borderWidth: "@border-width.medium",
		borderStyle: "@border-style.solid",
		borderColor: "@color.white",
		borderRadius: "@border-radius.full",
		boxShadow: "@box-shadow.sm",
		cursor: "grab",
		outline: "none",
		transitionProperty: "box-shadow, transform",
		transitionTimingFunction: "@easing.ease-in-out",
		transitionDuration: "150ms",
		"&:hover": {
			boxShadow: "@box-shadow.md",
		},
		"&:focus": {
			boxShadow: "@box-shadow.md",
		},
		"&:focus-visible": {
			outlineWidth: "2px",
			outlineStyle: "solid",
			outlineColor: "@color.primary",
			outlineOffset: "2px",
		},
		"&:active": {
			cursor: "grabbing",
		},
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
		size: {
			xs: { width: "@0.75", height: "@0.75" },
			sm: { width: "@1", height: "@1" },
			md: { width: "@1.25", height: "@1.25" },
			lg: { width: "@1.5", height: "@1.5" },
			xl: { width: "@2", height: "@2" },
		},
	},
	compoundVariants: [
		// Semantic colors (dynamic) — coloured handle with the base white ring.
		...colors.flatMap((color) => [
			{
				match: { color },
				css: {
					background: `@color.${color}`,
				},
			},
		]),

		// Warning — the fill's shades, since the theme's amber is too faint on a light page.
		{
			match: { color: "warning" as const },
			css: {
				background: "@color.warning-550",
				"&:dark": {
					background: "@color.warning",
				},
			},
		},

		// Light — a white handle in both themes. Its ring shows it on a light page.
		{
			match: { color: "light" as const },
			css: {
				background: "@color.white",
				borderColor: "@color.gray-500",
				"&:dark": {
					background: "@color.white",
					borderColor: "@color.gray-300",
				},
			},
		},

		// Dark — a dark handle in both themes. Its ring shows it on a dark page.
		{
			match: { color: "dark" as const },
			css: {
				background: "@color.gray-900",
				borderColor: "@color.gray-700",
				"&:dark": {
					background: "@color.gray-900",
					borderColor: "@color.gray-500",
				},
			},
		},

		// Neutral — adaptive (different light/dark values).
		{
			match: { color: "neutral" as const },
			css: {
				background: "@color.white",
				borderColor: "@color.gray-600",
				"&:dark": {
					background: "@color.gray-700",
					borderColor: "@color.gray-400",
				},
			},
		},
	],
	defaultVariants: {
		color: "primary",
		size: "md",
	},
});
