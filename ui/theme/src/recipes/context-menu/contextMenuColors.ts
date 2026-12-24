/**
 * The colors of a Context Menu's destructive items and shortcuts, on a light surface and on a dark one.
 * Each has at least 4.5:1 against the panel and against the item in every state, which
 * `contextMenuContrast.test.ts` measures. They follow the panel's own surface and not the page's
 * theme, since a `light` or `dark` panel stays that way in both.
 */
const light = {
	destructive: "error-600",
	destructiveHighlighted: "error-100",
	destructivePressed: "error-150",
	shortcut: "gray-650",
} as const;

const dark = {
	destructive: "error-300",
	destructiveHighlighted: "error-900",
	destructivePressed: "error-800",
	shortcut: "gray-300",
} as const;

/** Each `color`, with the surface it draws in the light theme, then in the dark one. */
export const contextMenuColors = {
	light: [light, light],
	dark: [dark, dark],
	neutral: [light, dark],
} as const;

export const contextMenuColorNames = ["light", "dark", "neutral"] as const;
