import { FIELD_MUTED_TEXT } from "../input/createFieldRecipe";

/** Below 16px, Safari on iOS zooms in when an input takes focus, so a finger's text is never smaller. */
export const MIN_TOUCH_FONT_SIZE = "1rem";

/**
 * How tall `useInputRecipe`'s field comes out at one size: its text's line, its padding and its border,
 * and never less than its `min-height`. `paddingBlock` counts `@spacing`. The button is as wide as this, so it has to be a length.
 */
function heights(minHeight: string, fontSize: string, paddingBlock: number) {
	const height = (font: string) =>
		`max(${minHeight}, calc(${font} * @line-height.normal + @spacing * ${2 * paddingBlock} + 2px))`;
	return { mouse: height(fontSize), touch: height(`max(${fontSize}, ${MIN_TOUCH_FONT_SIZE})`) };
}

/** The field's height at each size, on a screen without touch and on one with it. */
export const colorPickerHeights = {
	xs: heights("1.5rem", "@font-size.xs", 0.25),
	sm: heights("2rem", "@font-size.xs", 0.375),
	md: heights("2.25rem", "@font-size.sm", 0.5),
	lg: heights("2.5rem", "@font-size.md", 0.625),
	xl: heights("3rem", "@font-size.md", 0.75),
};

/**
 * What each size sets, by the tokens' names without `color-picker.`. `height` and `padding` come from
 * `useInputRecipe`'s, which `useColorPickerFieldRecipe.test.ts` checks.
 */
export const colorPickerSizes = {
	xs: {
		height: colorPickerHeights.xs.mouse,
		padding: "0.5rem",
		"icon.size": "0.875rem",
		"swatch.size": "1.5rem",
	},
	sm: {
		height: colorPickerHeights.sm.mouse,
		padding: "0.625rem",
		"icon.size": "1rem",
		"swatch.size": "1.5rem",
	},
	md: {
		height: colorPickerHeights.md.mouse,
		padding: "0.75rem",
		"icon.size": "1rem",
		"swatch.size": "1.5rem",
	},
	lg: {
		height: colorPickerHeights.lg.mouse,
		padding: "0.875rem",
		"icon.size": "1.25rem",
		"swatch.size": "1.75rem",
	},
	xl: {
		height: colorPickerHeights.xl.mouse,
		padding: "1rem",
		"icon.size": "1.25rem",
		"swatch.size": "2rem",
	},
};

/** The colors it draws, and what each is on. `colorPickerContrast.test.ts` measures them. */
export const colorPickerColors = {
	/** The edges of the button, the preview and each swatch, and the eyedropper's edge and icon. */
	edge: FIELD_MUTED_TEXT,
	/** Behind a button, on hover. */
	hover: "color-mix(in srgb, currentColor 8%, transparent)",
	/** On the page: the line under the field, and an error in it. They're the Field's. */
	message: "@color.text-weak",
	error: "@color.error",
	errorDark: "@color.error-400",
};

/** The thumb's two rings, from the inside out. One of them has 4.58:1 or more on any color. */
export const THUMB_RINGS = ["#fff", "#000"] as const;
const RING = `0 0 0 2px ${THUMB_RINGS[0]}, 0 0 0 4px ${THUMB_RINGS[1]}`;
export const thumbShadow = {
	rest: RING,
	/** Both rings again, further out, so focus shows on any color too. */
	focus: `${RING}, 0 0 0 6px ${THUMB_RINGS[0]}, 0 0 0 8px ${THUMB_RINGS[1]}`,
};
