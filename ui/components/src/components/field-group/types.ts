import type { FieldGroupRecipeProps } from "../../recipes.ts";

export interface FieldGroupBaseProps {
	/** Id of the field group element. */
	id?: string;
	/** Names the group for screen readers, and gives it its role. Or point `ariaLabelledby` at visible text. */
	label?: string;
	/** The id of the visible text that names the group, in place of `label`. */
	ariaLabelledby?: string;
	/** The ids of the text that describes the group, which screen readers read after its name. */
	ariaDescribedby?: string;
}

export interface FieldGroupProps
	extends FieldGroupBaseProps, Pick<FieldGroupRecipeProps, "orientation" | "block"> {}
