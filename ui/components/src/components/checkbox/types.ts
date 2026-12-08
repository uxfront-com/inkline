import type { CheckboxFieldRecipeProps } from "../../recipes.ts";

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
