import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { fieldRecipe } from "virtual:styleframe";

import IFieldBase from "../headless/IFieldBase.uf.tsx";
import type { FieldControlProps, FieldProps } from "../types.ts";

/**
 * The styled Field: the headless Field with the theme's field recipe, which lays out its label,
 * hint and error around the control, and never paints the control. Its default slot gets the
 * props to put on the control, `id`, `ariaDescribedby`, `ariaInvalid`, `required`, `disabled` and
 * `size`, and a Radio Group's `hint` and `error` too, so one spread or bind wires the control.
 * `control` says what kind of control it holds. The root mirrors `size` and `control` as
 * `data-size` and `data-control`, the parts carry `data-slot="label"`, `"hint"` and `"error"`, and a
 * consumer's `class`, attributes and ref land on the root.
 */
export default function IField({
	id,
	label,
	hint,
	error,
	required = false,
	disabled = false,
	size = "md",
	control = "text",
}: FieldProps) {
	const slots = defineSlots<{ default?(control: FieldControlProps): Element }>();

	return (
		<IFieldBase
			class={fieldRecipe({ size })}
			id={id}
			label={label}
			hint={hint}
			error={error}
			required={required}
			disabled={disabled}
			size={size}
			control={control}
		>
			{{
				default: (field: FieldControlProps) => (
					<>
						{slots.default?.({
							id: field.id,
							ariaDescribedby: field.ariaDescribedby,
							ariaInvalid: field.ariaInvalid,
							required: field.required,
							disabled: field.disabled,
							size: field.size,
							hint: field.hint,
							error: field.error,
						})}
					</>
				),
			}}
		</IFieldBase>
	);
}
