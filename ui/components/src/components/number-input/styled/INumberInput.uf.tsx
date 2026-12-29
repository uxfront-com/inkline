import { defineEmits, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { numberInputRecipe } from "virtual:styleframe";

import INumberInputBase from "../headless/INumberInputBase.uf.tsx";
import type { NumberInputProps } from "../types.ts";
import { fieldClasses } from "./fieldClass";

/**
 * The styled Number Input: the headless Number Input with the theme's recipes. People type an amount
 * the way their language writes it, or step it with the arrow keys and the two buttons, and a line
 * under the field says what's wrong with it. Nothing changes what they typed: not the scroll wheel,
 * and not a limit.
 *
 * `value` binds a number, or `null` for an empty field and for text that isn't a number people may
 * enter. It follows the typing, and `commit` fires once a change ends, which is the one to save on.
 * A form sends the plain number, like `1234.5`, under `name`. `leading` and `trailing` hold a unit,
 * hidden from assistive technologies, so the label or the hint says it too. Every attribute the
 * Number Input doesn't declare, its `class` and `style` included, lands on the root, which mirrors
 * `size` as `data-size`.
 */
export default function INumberInput({
	id,
	name,
	form,
	min,
	max,
	step = 1,
	largeStep,
	decimals = 0,
	grouping = true,
	steppers = true,
	locale = "en-US",
	placeholder,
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
}: NumberInputProps) {
	/** The number. It's `null` for an empty field, and while the text isn't a number people may enter. */
	const value = defineModel<number | null>("value", { default: null });
	const emit = defineEmits<{
		/** Once a change ends: people left the field, pressed `Enter` or let go of a key or a button. */
		commit: [value: number | null];
	}>();
	const slots = defineSlots<{
		/** A unit before the number, like a currency. It's decorative, so the label or the hint says it too. */
		leading?(): Element;
		/** A unit after the number, like kg or %. */
		trailing?(): Element;
		/** The icon in the button that steps down. */
		decreaseIcon?(): Element;
		/** The icon in the button that steps up. */
		increaseIcon?(): Element;
	}>();

	return (
		<INumberInputBase
			class={numberInputRecipe({ size })}
			classes={fieldClasses({ color, variant, size })}
			id={id}
			name={name}
			form={form}
			min={min}
			max={max}
			step={step}
			largeStep={largeStep}
			decimals={decimals}
			grouping={grouping}
			steppers={steppers}
			locale={locale}
			placeholder={placeholder}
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
			onCommit={(next: number | null) => emit("commit", next)}
		>
			{{
				leading: slots.leading,
				trailing: slots.trailing,
				decreaseIcon: slots.decreaseIcon,
				increaseIcon: slots.increaseIcon,
			}}
		</INumberInputBase>
	);
}
