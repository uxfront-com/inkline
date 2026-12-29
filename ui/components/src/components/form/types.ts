import type { FormRecipeProps } from "../../recipes.ts";

/** Something to fix, on one control or on the whole form. */
export interface FormError {
	/** The control's `name`. Leave it out for an error about the whole form, like "This event is full". */
	name?: string;
	/** The control's `id`, where it differs from its `name`. The summary links to it. */
	id?: string;
	/** What's wrong and how to fix it, in the same words as the field's own error. */
	message: string;
}

/** The classes a styled Form gives the parts of the headless one. */
export interface FormClasses {
	summary?: string;
}

export interface FormBaseProps {
	/**
	 * A submit is on its way. Another one is dropped until it's `false` again. Set it in every form that
	 * sends in the background.
	 */
	loading?: boolean;
	/**
	 * What happened, for a submit that leaves people on the page, like "Invitation sent". Screen readers
	 * say it.
	 */
	status?: string;
	/**
	 * Lists the errors at the top after a failed submit. Turn it off for a form of one or two fields. An
	 * error about the whole form still shows there.
	 */
	summary?: boolean;
	/** The summary's heading. Without a summary, the status message says it after a failed submit. */
	heading?: string;
	/** The heading's level, which fits the page around the form. */
	headingLevel?: 2 | 3 | 4 | 5 | 6;
	/** The word screen readers hear before the heading, in your language. */
	errorLabel?: string;
	/** The classes of its parts, which `IForm` sets. */
	classes?: FormClasses;
}

export interface FormProps extends Omit<FormBaseProps, "classes">, Pick<FormRecipeProps, "size"> {}
