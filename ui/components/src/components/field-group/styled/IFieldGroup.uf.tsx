import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { fieldGroupRecipe } from "virtual:styleframe";

import IFieldGroupBase from "../headless/IFieldGroupBase.uf.tsx";
import type { FieldGroupProps } from "../types.ts";

/**
 * The styled FieldGroup: joins the controls inside it, like inputs, selects, buttons, badges and
 * text in a `<span data-slot="text">`, into one unit. `label` names it for screen readers, and
 * `orientation` and `block` map to the recipe's axes.
 */
export default function IFieldGroup({
	id,
	label,
	ariaLabelledby,
	ariaDescribedby,
	orientation = "horizontal",
	block,
}: FieldGroupProps) {
	const slots = defineSlots<{ default?(): Element }>();

	return (
		<IFieldGroupBase
			id={id}
			class={fieldGroupRecipe({ orientation, block })}
			label={label}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			data-orientation={orientation}
			data-block={block === true || block === "true" ? "" : undefined}
		>
			{slots.default?.() ?? null}
		</IFieldGroupBase>
	);
}
