/**
 * The count's colors at the end of an avatar group, in the light theme and in the dark one. Its text
 * has at least 4.5:1 on each background, as WCAG 1.4.3 asks, and `avatarGroupContrast.test.ts` checks
 * it. Each one names a color token.
 */
export const avatarGroupCountColors = {
	text: { light: "color.gray-700", dark: "color.gray-200" },
	background: {
		rest: { light: "color.gray-100", dark: "color.gray-800" },
		hover: { light: "color.gray-200", dark: "color.gray-700" },
		pressed: { light: "color.gray-300", dark: "color.gray-600" },
	},
} as const;
