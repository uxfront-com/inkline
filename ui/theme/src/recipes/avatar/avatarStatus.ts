/** The five sizes' dots, in `rem`, so they grow with the text as the avatar does. */
export const avatarStatusSizes = {
	xs: "0.5rem",
	sm: "0.625rem",
	md: "0.75rem",
	lg: "0.875rem",
	xl: "1.125rem",
} as const;

/**
 * The color of each status's dot, in the light theme and, through `dark`, in the dark one. Each has at
 * least 3:1 against its ring, which has the page's background color, as WCAG 1.4.11 asks, and
 * `avatarContrast.test.ts` checks it. Each status also has a shape and a word of its own, so it never
 * rests on color alone.
 */
export const avatarStatusColors = {
	online: { light: "@color.success", dark: "@color.success" },
	away: { light: "@color.warning-500", dark: "@color.warning" },
	busy: { light: "@color.error", dark: "@color.error" },
	offline: { light: "@color.gray-500", dark: "@color.gray-400" },
} as const;
