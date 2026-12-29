export interface ConfirmDialogBaseProps {
	/** The dialog's `id`, which the ids of its title and description start with. */
	id?: string;
	/** The label of the button that changes nothing, for a question that doesn't name its own. */
	cancelLabel?: string;
	/** What screen readers hear as an action starts. */
	busyLabel?: string;
	/** Shown when an action fails, for a question that doesn't bring its own message. */
	errorMessage?: string;
	/** How wide it gets, at most. */
	size?: "sm" | "md" | "lg";
	/** The classes of its parts. A `class` goes on the element around the dialog. */
	classes?: ConfirmDialogClasses;
}

export interface ConfirmDialogClasses {
	/** The `<dialog>` itself. */
	dialog?: string;
	/** The button that changes nothing. */
	cancel?: string;
	/** The button that says yes. */
	confirm?: string;
	/** The button that says yes, in place of `confirm`, for a destructive question. */
	destructive?: string;
	/** The Spinner in the button that says yes, as the action runs. */
	spinner?: string;
	/** The Alert that says what went wrong. */
	error?: string;
}

export type ConfirmDialogProps = Omit<ConfirmDialogBaseProps, "classes">;

/** A question as the Confirm Dialog draws it: only text and flags, since callbacks stay in `confirm.ts`. */
export interface ConfirmDialogView {
	title: string;
	description: string;
	confirmLabel: string;
	cancelLabel: string;
	destructive: boolean;
	/** Its action is running. */
	busy: boolean;
	/** What to say about the last failure: one entry, with a new `id` for each failure, or none. */
	errors: Array<{ id: number; text: string }>;
}
