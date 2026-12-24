import type { OtpInputRecipeProps } from "../../recipes.ts";

/** How many characters a code can have. */
export type OtpInputLength = 4 | 5 | 6 | 7 | 8 | 9 | 10;

/** What a code is made of. */
export type OtpInputCharacters = "digits" | "letters-and-digits";

export interface OtpInputBaseProps {
	/** How many characters the code has. */
	length?: OtpInputLength;
}

export interface OtpInputControlBaseProps {
	/** Id of the native control. */
	id?: string;
	/** Name of the native control, which its form sends the code under. */
	name?: string;
	/** What the code is made of. Anything else is taken out as it goes in. */
	characters?: OtpInputCharacters;
	/** Disables the control. */
	disabled?: boolean;
	/** Marks the control as read-only, like while a code is being checked. */
	readonly?: boolean;
	/** Marks the control as required. */
	required?: boolean;
	/** Lets browsers and phones fill the code in. `"off"` is for a code that nobody sends. */
	autocomplete?: "one-time-code" | "off";
	/** Accessible name, exposed as `aria-label`, for a control with no visible label. */
	ariaLabel?: string;
	/** Id of the element that describes the control, exposed as `aria-describedby`. */
	ariaDescribedby?: string;
	/**
	 * Marks the control invalid, exposed as `aria-invalid="true"`. Set it only while an error message
	 * shows, and link that message with `ariaDescribedby`.
	 */
	ariaInvalid?: boolean;
}

export interface OtpInputProps
	extends
		OtpInputBaseProps,
		OtpInputControlBaseProps,
		Pick<OtpInputRecipeProps, "color" | "variant" | "size"> {
	/** Draws a dash after every so many cells, like `3` for `123-456`. The value never has one. */
	groupSize?: number;
}
