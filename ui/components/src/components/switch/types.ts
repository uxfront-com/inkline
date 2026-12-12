import type { SwitchFieldRecipeProps } from "../../recipes.ts";

export interface SwitchControlBaseProps {
	/** Id of the native control. */
	id?: string;
	/** Name of the native control, for form submission. */
	name?: string;
	/** Value the form sends under `name` while the switch is on. Defaults to `on`, as the browser's does. */
	value?: string;
	/** Disables the control. */
	disabled?: boolean;
	/** Marks the control as required, so its form can't be sent until it's on. */
	required?: boolean;
	/**
	 * Marks the control read-only: it announces `aria-readonly` and doesn't toggle, while it stays
	 * focusable and submittable, unlike `disabled`.
	 */
	readonly?: boolean;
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

// `color` and `size` come from the `switch-field` recipe. The shell `switch` recipe shares its
// `size` scale.
export interface SwitchProps
	extends SwitchControlBaseProps, Pick<SwitchFieldRecipeProps, "color" | "size"> {
	/** Label text; the default slot overrides it. */
	label?: string;
}
