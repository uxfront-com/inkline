/** What the Splitter's recipe and its contrast test share, so a color has one home. */

export const splitterColors = ["light", "dark", "neutral"] as const;

/** The colors of the handle and its buttons on a light surface, and on a dark one, by their tokens' names. */
export const onLight = {
	"line.color": "@color.gray-200",
	"grip.color": "@color.gray-500",
	"grip.hover.color": "@color.gray-900",
	"button.color": "@color.gray-900",
	"button.background": "@color.white",
	"button.hover.background": "@color.gray-100",
	"button.border-color": "@color.gray-500",
};
const onDark: typeof onLight = {
	"line.color": "@color.gray-700",
	"grip.color": "@color.gray-500",
	"grip.hover.color": "@color.white",
	"button.color": "@color.white",
	"button.background": "@color.gray-900",
	"button.hover.background": "@color.gray-800",
	"button.border-color": "@color.gray-500",
};

/** Each color in the light and the dark theme. `light` and `dark` stay the same in both. */
export const splitterPalettes = [
	{ color: "light", light: onLight, dark: onLight },
	{ color: "dark", light: onDark, dark: onDark },
	{ color: "neutral", light: onLight, dark: onDark },
] as const;
