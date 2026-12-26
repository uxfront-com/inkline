import { defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { timePickerRecipe } from "virtual:styleframe";

import ITimePickerBase from "../headless/ITimePickerBase.uf.tsx";
import type { TimePickerProps } from "../types.ts";
import { fieldClass } from "./fieldClass";

/**
 * The styled Time Picker: the headless Time Picker with the theme's recipes, drawn like the Combobox
 * beside it. People type a time as they'd write it, or pick it from the list, and a line under the
 * field says the time with its part of the day, or what's wrong with it.
 *
 * `value` binds the time as `HH:mm`, and a form sends the same text under `name`. It's `""` while the
 * text isn't a time people may pick. Every attribute the Time Picker doesn't declare, its `class` and
 * `style` included, lands on the root, which mirrors `size` as `data-size`.
 */
export default function ITimePicker({
	id,
	name,
	form,
	min,
	max,
	unavailable,
	interval = 30,
	openAt = "09:00",
	locale = "en-US",
	required = false,
	disabled = false,
	readonly = false,
	color,
	variant,
	size = "md",
	ariaLabel,
	ariaLabelledby,
	ariaDescribedby,
	ariaInvalid = false,
	labels,
}: TimePickerProps) {
	/** The time as `HH:mm`, or `""` for none, and while the text isn't a time people may pick. */
	const value = defineModel<string>("value", { default: "" });
	const slots = defineSlots<{
		/** The icon in the button that shows the times. */
		icon?(): Element;
	}>();
	return (
		<ITimePickerBase
			class={timePickerRecipe()}
			classes={{ field: fieldClass({ color, variant, size }) }}
			id={id}
			name={name}
			form={form}
			min={min}
			max={max}
			unavailable={unavailable}
			interval={interval}
			openAt={openAt}
			locale={locale}
			required={required}
			disabled={disabled}
			readonly={readonly}
			size={size}
			ariaLabel={ariaLabel}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			ariaInvalid={ariaInvalid}
			labels={labels}
			v-model:value={value.value}
		>
			{{ icon: slots.icon }}
		</ITimePickerBase>
	);
}
