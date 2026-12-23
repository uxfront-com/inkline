import type { SliderThumbRecipeProps } from "../../recipes.ts";

/** A mark on the track, with an optional label under it, or beside it when it's vertical. */
export interface SliderMark {
	/** Where it sits on the scale. */
	value: number;
	label?: string;
}

/** A string for each end of a range. */
export interface SliderEnds {
	start: string;
	end: string;
}

// `color` and `size` come from the `slider-thumb` recipe. The other three share its scales.
export interface SliderBaseProps extends Pick<SliderThumbRecipeProps, "color" | "size"> {
	/** Id of the native input, for a label to point at. In a range, it's the first input's. */
	id?: string;
	/** Name the form sends the value under. A range sends both ends under it, the lowest first. */
	name?: string;
	min?: number;
	max?: number;
	/** How far apart the allowed values are, counted from `min`. */
	step?: number;
	/** Two thumbs, bound with `start` and `end` in place of `value`. */
	range?: boolean;
	/** The least a range's ends keep between them, in the value's own unit. */
	minGap?: number;
	orientation?: "horizontal" | "vertical";
	marks?: Array<SliderMark>;
	/** The value in words, like "$20", or one for each end of a range. Without it, screen readers get the number. */
	valueText?: string | SliderEnds;
	/** The name of each thumb in a range, like "Lowest price" and "Highest price". */
	labels?: SliderEnds;
	disabled?: boolean;
	/** Accessible name, exposed as `aria-label`: the input's, or the group's in a range. */
	ariaLabel?: string;
	/** Id of the text that names it, exposed as `aria-labelledby`: the input's, or the group's in a range. */
	ariaLabelledby?: string;
	/** Id of the element that describes it, exposed as `aria-describedby` on each thumb. */
	ariaDescribedby?: string;
	/**
	 * Marks each thumb invalid, exposed as `aria-invalid="true"`. Set it only while an error message
	 * shows, and link that message with `ariaDescribedby`.
	 */
	ariaInvalid?: boolean;
}

export type SliderProps = SliderBaseProps;
