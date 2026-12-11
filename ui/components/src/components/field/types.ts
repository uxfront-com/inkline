import type { FieldRecipeProps } from "../../recipes.ts";

/**
 * The kind of control in a Field, which sets where its label, hint and error go:
 *
 * - `text`: an Input, a Textarea or a native text control. The label above it, the hint between
 *   them, the error after it.
 * - `checkbox`: a Checkbox, which its own `<label>` names. The hint and error after it.
 * - `switch`: a Switch. The label before it on the same row, the hint and error under both.
 * - `checkbox-group`: a Checkbox Group, which its `<legend>` names. The hint and error after it.
 * - `radio-group`: a Radio Group, which renders its own legend, hint and error, so the Field hands
 *   it `hint` and `error` and renders only its root around it.
 */
export type FieldControl = "text" | "checkbox" | "switch" | "checkbox-group" | "radio-group";

/**
 * What the Field's default slot hands the control, to spread or bind onto it. Every key is always
 * there, and is `undefined` where it doesn't apply, so the control keeps its own default.
 */
export interface FieldControlProps {
	/** The control's `id`, which the label's `for`, and the hint's and error's ids, come from. */
	id: string;
	/** The hint's id, then the error's, while they're shown. Never set for a Radio Group. */
	ariaDescribedby: string | undefined;
	/** `true` only while there's an error. Never set for a Radio Group. */
	ariaInvalid: boolean | undefined;
	/** The native `required`. Never set for a Checkbox Group, since HTML can't require one of them. */
	required: boolean | undefined;
	/** Disables the control. */
	disabled: boolean | undefined;
	/** The Field's size. */
	size: FieldRecipeProps["size"];
	/** The hint, for a Radio Group to render. Set only for a Radio Group. */
	hint: string | undefined;
	/** The error, for a Radio Group to render. Set only for a Radio Group. */
	error: string | undefined;
}

// `size` takes the recipe's five sizes, and the headless Field shows it as `data-size`.
export interface FieldBaseProps extends Pick<FieldRecipeProps, "size"> {
	/**
	 * The control's `id`, which its label, hint and error point at. The ids of the hint and error
	 * start with it, so give each Field on a page its own.
	 */
	id: string;
	/**
	 * Names a text control or a Switch, as its `<label>`. A Checkbox, a Checkbox Group and a Radio
	 * Group name themselves, so they don't take one.
	 */
	label?: string;
	/** Help people need before they fill it in, read after the control's name. */
	hint?: string;
	/** What's wrong and how to fix it. While it's set, the control is invalid and described by it. */
	error?: string;
	/** Sets the control's native `required`, or each radio's. A Checkbox Group never gets it. */
	required?: boolean;
	/** Disables the control. */
	disabled?: boolean;
	/** The kind of control in the default slot, which sets where the label, hint and error go. */
	control?: FieldControl;
}

// The styled Field takes the headless one's props, and gives its root the recipe's class for `size`.
export type FieldProps = FieldBaseProps;
