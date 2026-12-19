/**
 * The color of each toast type's icon and border, in the light theme and, through `dark`, in the dark
 * one. Each has at least 3:1 against the toast in its theme, as WCAG 1.4.11 asks of an icon and a
 * border, and `toastContrast.test.ts` checks it. The type is also said in words and shown by the
 * icon's shape, so it never rests on color alone.
 */
export const toastTypeColors = {
	info: { light: "@color.info-550", dark: "@color.info-400" },
	success: { light: "@color.success-550", dark: "@color.success-400" },
	warning: { light: "@color.warning-550", dark: "@color.warning-400" },
	error: { light: "@color.error-550", dark: "@color.error-400" },
} as const;

/** The toast's own surface and text, in each theme, the Dialog's neutral solid panel. */
export const toastSurface = {
	light: { background: "@color.white", color: "@color.text" },
	dark: { background: "@color.gray-900", color: "@color.white" },
} as const;
