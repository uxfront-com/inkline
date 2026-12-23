import type { DrawerRecipeProps } from "../../recipes.ts";
import type { DialogBaseProps, DialogCloseReason } from "../dialog/types.ts";

/** Why the drawer asks to close, which is the Dialog's own list. */
export type DrawerCloseReason = DialogCloseReason;

/** The Dialog's props with an edge, and without a role, since a confirmation is a Dialog. */
export interface DrawerBaseProps extends Omit<DialogBaseProps, "role"> {
	/**
	 * The edge of the screen it's on, and slides in from. `start` and `end` follow the reading
	 * direction. `size` sets the width at those two, and does nothing at `top` and `bottom`.
	 */
	side?: "start" | "end" | "top" | "bottom";
	/**
	 * Always `dialog`, so there's no need to set it. It's declared so that a role passed as an
	 * attribute stops here: on the Dialog, `alertdialog` would take the close button away.
	 */
	role?: "dialog";
}

export interface DrawerProps
	extends DrawerBaseProps, Pick<DrawerRecipeProps, "color" | "variant"> {}
