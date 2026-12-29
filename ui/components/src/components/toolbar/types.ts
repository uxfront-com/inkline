import type { ToolbarRecipeProps } from "../../recipes.ts";

export interface ToolbarBaseProps {
	/** Names the toolbar for what its tools are for, like "Text formatting". Or use `ariaLabelledby`. */
	label?: string;
	/** Id of the visible text that names the toolbar, in place of `label`. */
	ariaLabelledby?: string;
	/** Which way the tools run, and which arrow keys move between them: left and right, or up and down. */
	orientation?: "horizontal" | "vertical";
}

export interface ToolbarProps extends ToolbarBaseProps, Pick<ToolbarRecipeProps, "orientation"> {}
