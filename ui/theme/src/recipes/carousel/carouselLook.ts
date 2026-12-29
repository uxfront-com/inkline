/** What the Carousel's recipe and its contrast test share, so a color has one home. */

export const carouselColors = ["light", "dark", "neutral"] as const;
export const carouselSizes = ["sm", "md", "lg"] as const;

export type CarouselSize = (typeof carouselSizes)[number];

/** The colors of the count and the buttons on a light surface, and on a dark one, by their tokens' names. */
export const onLight = {
	"count.color": "@color.gray-600",
	"control.color": "@color.gray-900",
	"control.border-color": "@color.gray-500",
	"control.hover.background": "@color.gray-100",
	"control.active.background": "@color.gray-200",
};
const onDark: typeof onLight = {
	"count.color": "@color.gray-400",
	"control.color": "@color.white",
	"control.border-color": "@color.gray-500",
	"control.hover.background": "@color.gray-800",
	"control.active.background": "@color.gray-700",
};

/** Each color in the light and the dark theme. `light` and `dark` stay the same in both. */
export const carouselPalettes = [
	{ color: "light", light: onLight, dark: onLight },
	{ color: "dark", light: onDark, dark: onDark },
	{ color: "neutral", light: onLight, dark: onDark },
] as const;
