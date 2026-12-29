/**
 * The bubble's fill, text and border for each color and variant, in the light and the dark theme. The
 * root recipe paints `IChatMessage`'s content with them, and the content recipe a bubble of your own.
 *
 * `light` and `dark` stay the same in both themes, so each has a fill of its own: without one, its text
 * would sit on a page it can't be read on. `ghost` has no bubble, so it isn't here.
 */
export const chatMessageBubbles = [
	// Light (fixed across themes — light-toned bubble in both modes)
	{
		match: { color: "light" as const, variant: "solid" as const },
		css: {
			background: "@color.white",
			color: "@color.text",
			borderColor: "@color.gray-200",
			"&:dark": {
				background: "@color.white",
				color: "@color.text-inverted",
				borderColor: "@color.gray-200",
			},
		},
	},
	{
		match: { color: "light" as const, variant: "outline" as const },
		css: {
			background: "@color.white",
			borderColor: "@color.gray-200",
			color: "@color.gray-700",
			"&:dark": {
				background: "@color.white",
				borderColor: "@color.gray-200",
				color: "@color.gray-700",
			},
		},
	},
	{
		match: { color: "light" as const, variant: "soft" as const },
		css: {
			background: "@color.gray-100",
			color: "@color.gray-700",
			"&:dark": {
				background: "@color.gray-100",
				color: "@color.gray-700",
			},
		},
	},
	{
		match: { color: "light" as const, variant: "subtle" as const },
		css: {
			background: "@color.gray-100",
			color: "@color.gray-700",
			borderColor: "@color.gray-200",
			"&:dark": {
				background: "@color.gray-100",
				color: "@color.gray-700",
				borderColor: "@color.gray-200",
			},
		},
	},

	// Dark (fixed across themes — dark-toned bubble in both modes)
	{
		match: { color: "dark" as const, variant: "solid" as const },
		css: {
			background: "@color.gray-900",
			color: "@color.text-inverted",
			borderColor: "@color.gray-700",
			"&:dark": {
				background: "@color.gray-900",
				color: "@color.text",
				borderColor: "@color.gray-700",
			},
		},
	},
	{
		match: { color: "dark" as const, variant: "outline" as const },
		css: {
			background: "@color.gray-900",
			borderColor: "@color.gray-700",
			color: "@color.gray-300",
			"&:dark": {
				background: "@color.gray-900",
				borderColor: "@color.gray-700",
				color: "@color.gray-300",
			},
		},
	},
	{
		match: { color: "dark" as const, variant: "soft" as const },
		css: {
			background: "@color.gray-800",
			color: "@color.gray-300",
			"&:dark": {
				background: "@color.gray-800",
				color: "@color.gray-300",
			},
		},
	},
	{
		match: { color: "dark" as const, variant: "subtle" as const },
		css: {
			background: "@color.gray-800",
			color: "@color.gray-300",
			borderColor: "@color.gray-700",
			"&:dark": {
				background: "@color.gray-800",
				color: "@color.gray-300",
				borderColor: "@color.gray-700",
			},
		},
	},

	// Neutral (adaptive — light in light mode, dark in dark mode)
	{
		match: { color: "neutral" as const, variant: "solid" as const },
		css: {
			background: "@color.white",
			color: "@color.text",
			borderColor: "@color.gray-200",
			"&:dark": {
				background: "@color.gray-900",
				color: "@color.white",
				borderColor: "@color.gray-700",
			},
		},
	},
	{
		match: { color: "neutral" as const, variant: "outline" as const },
		css: {
			borderColor: "@color.gray-200",
			color: "@color.gray-700",
			"&:dark": {
				borderColor: "@color.gray-700",
				color: "@color.gray-300",
			},
		},
	},
	{
		match: { color: "neutral" as const, variant: "soft" as const },
		css: {
			background: "@color.gray-100",
			color: "@color.gray-700",
			"&:dark": {
				background: "@color.gray-800",
				color: "@color.gray-300",
			},
		},
	},
	{
		match: { color: "neutral" as const, variant: "subtle" as const },
		css: {
			background: "@color.gray-100",
			color: "@color.gray-700",
			borderColor: "@color.gray-200",
			"&:dark": {
				background: "@color.gray-800",
				color: "@color.gray-300",
				borderColor: "@color.gray-700",
			},
		},
	},
];
