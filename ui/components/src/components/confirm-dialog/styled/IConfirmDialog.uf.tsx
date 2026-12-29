import { confirmDialogRecipe } from "virtual:styleframe";

import IConfirmDialogBase from "../headless/IConfirmDialogBase.uf.tsx";
import type { ConfirmDialogProps } from "../types.ts";
import { partClasses } from "./partClasses";

/**
 * The styled Confirm Dialog: the headless one, in the Dialog's, the Button's and the Alert's recipes. Put
 * one in your app's layout, then ask from anywhere with `confirmDialog()`, which gives `true` only once
 * people say yes and the action is done. Attributes and listeners go on the `<dialog>`, and a `class` on
 * the element around it.
 */
export default function IConfirmDialog({
	id = "confirm-dialog",
	cancelLabel = "Cancel",
	busyLabel = "Working",
	errorMessage = "That didn't work. Try again.",
	size = "sm",
}: ConfirmDialogProps) {
	return (
		<IConfirmDialogBase
			class={confirmDialogRecipe({})}
			classes={partClasses(size)}
			id={id}
			cancelLabel={cancelLabel}
			busyLabel={busyLabel}
			errorMessage={errorMessage}
			size={size}
		/>
	);
}
