import type { InputRecipeProps } from "../../recipes.ts";

/** The Number Input's words, in the language of `locale`. Each `{…}` is where a name or a number goes. */
export interface NumberInputLabels {
	/** Names the button that steps up. "Increase {name}" by default. */
	increase: string;
	/** Names the button that steps down. "Decrease {name}" by default. */
	decrease: string;
	/** The error for text that isn't a number. "Enter a number, like {example}" by default. */
	notNumber: string;
	/** The error for a fraction where only whole numbers go. "Enter a whole number" by default. */
	notWhole: string;
	/** The error for a number between two steps. "Enter {low} or {high}" by default. */
	between: string;
	/** The error for a number under `min`. "Enter {min} or more" by default. */
	tooLow: string;
	/** The error for a number over `max`. "Enter {max} or less" by default. */
	tooHigh: string;
	/** The error for more digits than a number can hold. "Enter at most 15 digits" by default. */
	tooLong: string;
}

/** The classes of the parts that a recipe of the Input's draws. */
export interface NumberInputClasses {
	/** The part with the border, around the number, its unit and the buttons. */
	field?: string;
	/** The unit before the number. */
	leading?: string;
	/** The unit after the number. */
	trailing?: string;
}

export interface NumberInputBaseProps extends Pick<InputRecipeProps, "size"> {
	/** The input's `id`, which a `<label for>` points at. The error's starts with it. */
	id: string;
	/** The form sends the number under this name, like `1234.5`, in every language. */
	name?: string;
	/** The `id` of the form it belongs to, when it isn't inside it. */
	form?: string;
	/** The lowest number people can enter. */
	min?: number;
	/** The highest number people can enter. */
	max?: number;
	/** The gap between the numbers people can enter, and how far one press goes. A price has `0.01`. */
	step?: number;
	/** How far `Page Up` and `Page Down` go. Without it, ten steps. */
	largeStep?: number;
	/** The decimals it always shows, like 2 for a price. `step` says which ones people can enter. */
	decimals?: number;
	/** Groups the thousands, like `1,234`. Turn it off for a year. */
	grouping?: boolean;
	/** Shows the two buttons that step. */
	steppers?: boolean;
	/** The language numbers are read and written in, like `de-DE`. */
	locale?: string;
	/** Text in the empty field. It's no label, since it goes as people type. */
	placeholder?: string;
	/** Marks the field as required. */
	required?: boolean;
	/** Disables the field, and its form leaves the number out. */
	disabled?: boolean;
	/** People can read the number and not change it. Its form still sends it. */
	readonly?: boolean;
	/** Accessible name, exposed as `aria-label`, for a field with no visible label. */
	ariaLabel?: string;
	/** Id of the element that names the field, exposed as `aria-labelledby`. */
	ariaLabelledby?: string;
	/** Id of the element that describes the field, exposed as `aria-describedby`, before the error's own. */
	ariaDescribedby?: string;
	/** Marks the field invalid for an error of your own. Its own errors mark it without this. */
	ariaInvalid?: boolean;
	/** Its words, in the language of `locale`. */
	labels?: Partial<NumberInputLabels>;
	/** Classes for the parts, for a look of your own. */
	classes?: NumberInputClasses;
}

export interface NumberInputProps
	extends Omit<NumberInputBaseProps, "classes">, Pick<InputRecipeProps, "color" | "variant"> {}
