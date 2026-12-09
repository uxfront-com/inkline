import type { TextareaRecipeProps } from "../../recipes.ts";
import type { InputAutocomplete } from "../input/types.ts";

export interface TextareaControlBaseProps {
	/** Id of the native control. With a `limit`, the count's id is this one followed by `-count`. */
	id?: string;
	/** Name of the native control, for form submission. */
	name?: string;
	/** Placeholder text. */
	placeholder?: string;
	/** Disables the control. */
	disabled?: boolean;
	/** Marks the control as read-only. */
	readonly?: boolean;
	/** Marks the control as required. */
	required?: boolean;
	/** The browser's autofill hint, like `"street-address"`. */
	autocomplete?: InputAutocomplete;
	/** How many lines it shows. It's never shorter, even when people resize it. Defaults to `3`. */
	rows?: number;
	/** Grows with its text, up to `maxRows`, rather than scrolling. People can't resize it then. */
	autoGrow?: boolean;
	/** How many lines it grows to with `autoGrow`, before it scrolls. Without it, it keeps growing. */
	maxRows?: number;
	/**
	 * The most characters it takes, counted in code points. It never sets `maxlength`, so people can
	 * type and paste past it, and over it the control is invalid.
	 */
	limit?: number;
	/** Accessible name, exposed as `aria-label`, for a control with no visible label. */
	ariaLabel?: string;
	/** Id of the element that describes the control, exposed as `aria-describedby`. */
	ariaDescribedby?: string;
	/**
	 * Marks the control invalid, exposed as `aria-invalid="true"`. Set it only while an error message
	 * shows, and link that message with `ariaDescribedby`. Over its `limit`, it's invalid anyway.
	 */
	ariaInvalid?: boolean;
}

export interface TextareaCountBaseProps {
	/** Id of the count, which the control's `aria-describedby` names. */
	id?: string;
	/** The text it counts. */
	value?: string;
	/** The most characters the text takes. */
	limit: number;
}

// `size` takes the Input's five sizes, so a textarea and an input of one size line up in a form.
export interface TextareaProps
	extends TextareaControlBaseProps, Pick<TextareaRecipeProps, "color" | "variant" | "size"> {}
