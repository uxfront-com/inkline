import type { DialogRecipeProps } from "../../recipes.ts";

/**
 * Why the dialog asks to close, or `closed` when it's already closed, like when the browser closed it
 * itself.
 */
export type DialogCloseReason = "escape" | "close-button" | "backdrop" | "action" | "closed";

export interface DialogBaseProps {
	/**
	 * The dialog's `id`. The ids of its title and description start with it, so give each dialog on a
	 * page its own.
	 */
	id: string;
	/** The heading that names the dialog, like "Delete project?". */
	title: string;
	/** A sentence or two on what the dialog is about, which screen readers read after its title. */
	description?: string;
	/**
	 * Whether the dialog is open. It never changes on its own, so set it to `false` when `close`
	 * fires.
	 */
	open?: boolean;
	/**
	 * `"alertdialog"` is for a confirmation that needs an answer. It has no close button, and ignores
	 * a press on the backdrop.
	 */
	role?: "dialog" | "alertdialog";
	/** How wide it gets, at most. */
	size?: "sm" | "md" | "lg";
	/** The close button's label, which screen readers read and voice control users say. */
	closeLabel?: string;
}

export interface DialogProps
	extends DialogBaseProps, Pick<DialogRecipeProps, "color" | "variant"> {}
