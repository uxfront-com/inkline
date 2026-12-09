import type { CheckboxFieldRecipeProps, CheckboxGroupRecipeProps } from "../../recipes.ts";

export interface CheckboxControlBaseProps {
	/** Id of the native control. */
	id?: string;
	/** Name of the native control, for form submission. */
	name?: string;
	/** Value the form sends under `name` while the box is checked. Defaults to `on`, as the browser's does. */
	value?: string;
	/** Disables the control. */
	disabled?: boolean;
	/** Marks the control as required (must be checked to submit). */
	required?: boolean;
	/** Marks the control as read-only: it stays focusable but the value cannot be toggled. */
	readonly?: boolean;
	/**
	 * Renders the partially-checked ("mixed") state. A "Select all" box works it out from the options it
	 * stands for. While it's set, the box shows the dash and reports mixed, even when it's checked.
	 */
	indeterminate?: boolean;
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

// `size` feeds both the wrapper (`checkbox`) and the box (`checkbox-field`) recipes, which share the
// same `xs | sm | md | lg | xl` set. `color` applies to the box only.
export interface CheckboxProps
	extends CheckboxControlBaseProps, Pick<CheckboxFieldRecipeProps, "color" | "size"> {
	/** Label text; the default slot overrides it. */
	label?: string;
}

export interface CheckboxGroupBaseProps {
	/** Id of the `<fieldset>`. */
	id?: string;
	/** Legend text, which names the group; the default slot overrides it. */
	legend?: string;
	/** Disables the `<fieldset>`, and with it every box inside. */
	disabled?: boolean;
	/**
	 * Ids of the elements that describe the group, exposed as `aria-describedby`: its hint first, then
	 * its error message.
	 */
	ariaDescribedby?: string;
	/**
	 * Marks the group invalid, exposed as `aria-invalid="true"`. Set it only while its error message
	 * shows, and link that message with `ariaDescribedby`.
	 */
	ariaInvalid?: boolean;
}

/** One option of a checkbox group. */
export interface CheckboxGroupOption {
	/** What the form sends for it while it's checked, and what the group's value lists. */
	value: string;
	/** The text that names its checkbox. */
	label: string;
}

// `size` feeds the group's recipe and every box in it, which share the `xs | sm | md | lg | xl` set.
// `orientation` is the group's axis and `color` the boxes'.
export interface CheckboxGroupProps
	extends
		CheckboxGroupBaseProps,
		Pick<CheckboxGroupRecipeProps, "size" | "orientation">,
		Pick<CheckboxFieldRecipeProps, "color"> {
	/** One checkbox per option, in this order. */
	options?: CheckboxGroupOption[];
	/** The name every option's box shares, so the form sends a value for each checked one. */
	name?: string;
	/**
	 * The label of a box above the options that checks or clears them all, and shows whether all,
	 * some or none are checked. Leave it unset for no such box.
	 */
	selectAll?: string;
}

// One box of a checkbox group: an option, or the select-all box.
export interface CheckboxGroupItemProps extends Pick<
	CheckboxProps,
	"name" | "value" | "indeterminate" | "ariaInvalid" | "color" | "size" | "label"
> {
	/** Whether the box shows checked. It follows this prop, and asks for a change with `checkedChange`. */
	checked?: boolean;
}
