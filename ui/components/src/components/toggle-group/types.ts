import type { ToggleGroupRecipeProps, ToggleRecipeProps } from "../../recipes.ts";

/** One item of a toggle group. */
export interface ToggleGroupOption {
	/** What the group's value holds while this item is on, unique in its group. */
	value: string;
	/** Names the item, on or off. With `iconOnly` it's hidden from view, and still names it. */
	label: string;
	/** Takes this one item away, while the others stay. */
	disabled?: boolean;
}

export interface ToggleGroupBaseProps {
	/** Makes the root a `group` of buttons, any number of them on. Without it, it's a `radiogroup`. */
	multiple?: boolean;
	/** Names the group, like "View", for screen readers. Or point `ariaLabelledby` at visible text. */
	label?: string;
	/** Id of the visible text that names the group, in place of `label`. */
	ariaLabelledby?: string;
	/** Id of the text that describes the group. */
	ariaDescribedby?: string;
}

/** What an item takes, whether it's a radio or a button. */
export interface ToggleGroupItemBaseProps {
	/** The value this item stands for. */
	option: string;
	/** The item's text, when its default slot is empty. */
	label?: string;
	/** Takes the item away. */
	disabled?: boolean;
}

export interface ToggleGroupRadioBaseProps extends ToggleGroupItemBaseProps {
	/** The name the group's radios share, which makes them turn each other off. */
	name: string;
}

export interface ToggleGroupProps
	extends
		ToggleGroupBaseProps,
		Pick<ToggleRecipeProps, "color" | "variant">,
		Pick<ToggleGroupRecipeProps, "size" | "orientation"> {
	/** The items, in order. */
	options: Array<ToggleGroupOption>;
	/** Lets any number of items be on, or none, so the value is an array. Without it, one is on at a time. */
	multiple?: boolean;
	/**
	 * The name a form sends the value under, with one on. Without it, the group makes one up. With
	 * `multiple`, nothing is sent.
	 */
	name?: string;
	/** Disables every item. */
	disabled?: boolean;
	/** Hides the labels from view, and keeps them for assistive technologies. Fill `leading` with icons. */
	iconOnly?: boolean;
}

/** What is on. */
export type ToggleGroupValue = string | Array<string>;
