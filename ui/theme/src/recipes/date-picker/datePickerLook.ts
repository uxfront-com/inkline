import { FIELD_MUTED_TEXT } from "../input/createFieldRecipe";

/**
 * What each size sets, by the tokens' names without `date-picker.`. `height` and `padding` are
 * `useDatePickerFieldRecipe`'s, which `useDatePickerRecipe.test.ts` checks.
 */
export const datePickerSizes = {
	xs: { height: "1.5rem", padding: "0.5rem", "icon.size": "0.875rem" },
	sm: { height: "2rem", padding: "0.625rem", "icon.size": "1rem" },
	md: { height: "2.25rem", padding: "0.75rem", "icon.size": "1rem" },
	lg: { height: "2.5rem", padding: "0.875rem", "icon.size": "1.25rem" },
	xl: { height: "3rem", padding: "1rem", "icon.size": "1.25rem" },
};

/** The colors it draws, and what each is on. `datePickerContrast.test.ts` measures them. */
export const datePickerColors = {
	/** In the field: the button's icon and the labels of a range's two ends. */
	muted: FIELD_MUTED_TEXT,
	/** Behind the icon, on hover. */
	hover: "color-mix(in srgb, currentColor 8%, transparent)",
	/** On the page: the line under the field, and an error in it. They're the Field's. */
	message: "@color.text-weak",
	error: "@color.error",
	errorDark: "@color.error-400",
};
