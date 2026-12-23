import type { ProgressBarRecipeProps } from "../../recipes.ts";

export interface ProgressBaseProps extends Pick<ProgressBarRecipeProps, "color" | "size"> {
	/** How much is done, in your own unit, like 3 files. Leave it out, or pass `null`, while nobody knows. */
	value?: number | null;
	/** How much there is to do, in the same unit as `value`, like 10 files. */
	max?: number;
	/** The value in words, when they say more than the percentage, like "3 of 10 files". */
	valueText?: string;
	/** Names the bar for screen readers. It isn't shown, so point `ariaLabelledby` at visible text when there is some. */
	label?: string;
	/** The id of the visible text that names the bar. */
	ariaLabelledby?: string;
	/** The id of the text that describes the bar, like how long it can take. */
	ariaDescribedby?: string;
}

export type ProgressProps = ProgressBaseProps;
