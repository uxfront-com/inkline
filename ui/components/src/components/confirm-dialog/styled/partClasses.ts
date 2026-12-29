import { alertRecipe, buttonRecipe, dialogRecipe, spinnerCircleRecipe } from "virtual:styleframe";

import type { ConfirmDialogClasses, ConfirmDialogProps } from "../types.ts";

/**
 * The classes of the Dialog, its Buttons, its Spinner and its Alert. They're inside the headless Confirm
 * Dialog, so their classes go there as a prop, and a component can call a recipe only in a `class`
 * (`UF5006`).
 */
export const partClasses = (
	size: NonNullable<ConfirmDialogProps["size"]>,
): ConfirmDialogClasses => ({
	dialog: dialogRecipe({ color: "neutral", variant: "solid", size }),
	cancel: buttonRecipe({ color: "neutral", variant: "outline", size: "md" }),
	confirm: buttonRecipe({ color: "primary", variant: "solid", size: "md" }),
	destructive: buttonRecipe({ color: "error", variant: "solid", size: "md" }),
	spinner: `spinner ${spinnerCircleRecipe({ size: "inherit" })}`,
	error: alertRecipe({ variant: "subtle", size: "sm" }),
});
