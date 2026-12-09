import { defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { radioFieldRecipe, radioGroupRecipe, radioRecipe } from "virtual:styleframe";

import IRadioBase from "../headless/IRadioBase.uf.tsx";
import IRadioFieldBase from "../headless/IRadioFieldBase.uf.tsx";
import IRadioGroupBase from "../headless/IRadioGroupBase.uf.tsx";
import type { RadioGroupProps } from "../types.ts";

/**
 * The styled RadioGroup: a single-select control. It renders a `<fieldset>` named by its `legend`,
 * with its `hint` and `error`, and one radio for each entry of `options`, each bound to its `value`
 * model, which holds the value of the radio that's checked. The radios share `name`, so one is
 * checked at a time and its form sends it under that name, and `required` makes each one required.
 * The default slot renders after the radios, inside the fieldset, for content that belongs to the
 * question. `color`, `size` and `orientation` map to the recipes' axes. The fieldset mirrors `size`
 * and `orientation` as `data-size` and `data-orientation`, each radio's `<label>` mirrors `size`,
 * and the row, its control and its text carry `data-slot="radio"`, `"control"` and `"label"`.
 */
export default function IRadioGroup({
	id,
	name,
	legend,
	hint,
	error,
	readonly = false,
	options = [],
	color,
	size = "md",
	orientation = "vertical",
	disabled = false,
	required = false,
	ariaDescribedby,
}: RadioGroupProps) {
	const value = defineModel<string>("value");
	const slots = defineSlots<{ default?(): Element }>();

	return (
		<IRadioGroupBase
			id={id}
			name={name}
			legend={legend}
			hint={hint}
			error={error}
			disabled={disabled}
			readonly={readonly}
			ariaDescribedby={ariaDescribedby}
			class={radioGroupRecipe({ orientation, size })}
			data-size={size}
			data-orientation={orientation}
		>
			{options.map((option) => (
				<IRadioBase
					key={option.value}
					class={radioRecipe({ size })}
					data-slot="radio"
					data-size={size}
				>
					<IRadioFieldBase
						class={radioFieldRecipe({ color, size })}
						data-slot="control"
						name={name}
						value={option.value}
						disabled={disabled || option.disabled}
						required={required}
						readonly={readonly}
						v-model:selected={value.value}
					/>
					<span class="radio-label" data-slot="label">
						{option.label ?? option.value}
					</span>
				</IRadioBase>
			))}
			{slots.default?.()}
		</IRadioGroupBase>
	);
}
