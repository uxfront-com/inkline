import { FIELD_MUTED_TEXT } from "../input/createFieldRecipe";

/**
 * What each size sets, by the tokens' names without `number-input.`. `height` is the
 * least a field takes, and it and the padding are `useInputRecipe`'s, which `useNumberInputRecipe.test.ts` checks.
 */
export const numberInputSizes = {
	xs: {
		height: "1.5rem",
		"padding-block": "0.25rem",
		"padding-inline": "0.5rem",
		"icon.size": "0.875rem",
	},
	sm: {
		height: "2rem",
		"padding-block": "0.375rem",
		"padding-inline": "0.625rem",
		"icon.size": "1rem",
	},
	md: {
		height: "2.25rem",
		"padding-block": "0.5rem",
		"padding-inline": "0.75rem",
		"icon.size": "1rem",
	},
	lg: {
		height: "2.5rem",
		"padding-block": "0.625rem",
		"padding-inline": "0.875rem",
		"icon.size": "1.25rem",
	},
	xl: {
		height: "3rem",
		"padding-block": "0.75rem",
		"padding-inline": "1rem",
		"icon.size": "1.25rem",
	},
};

/** The colors it draws, and what each is on. `numberInputContrast.test.ts` measures them. */
export const numberInputColors = {
	/** In the field: the buttons' icons. */
	icon: FIELD_MUTED_TEXT,
	/** Behind an icon, on hover. */
	hover: "color-mix(in srgb, currentColor 8%, transparent)",
	/** On the page: the error, in the Field's reds. */
	error: "@color.error",
	errorDark: "@color.error-400",
};
