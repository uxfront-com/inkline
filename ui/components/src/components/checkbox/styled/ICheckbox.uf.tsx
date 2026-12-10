import { defineModel, defineOptions, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { checkboxFieldRecipe, checkboxRecipe } from "virtual:styleframe";

import ICheckboxBase from "../headless/ICheckboxBase.uf.tsx";
import ICheckboxControlBase from "../headless/ICheckboxControlBase.uf.tsx";
import type { CheckboxProps } from "../types.ts";

/**
 * The styled Checkbox: a labelled boolean control that composes the `<label>` wrapper and the native
 * `<input type="checkbox">`, styled together, with its text after the box. The wrapper recipe's class
 * falls through to the `<label>` and the field recipe's to the `<input>`. `checked` binds through to
 * the control, and `indeterminate` and `readonly` pass on as props. A consumer's `class` and `style`
 * stay on the `<label>`, and every other attribute, listener and ref lands on the `<input>`. The
 * `<label>` mirrors `size` as `data-size`. The box carries `data-slot="box"`, and after it comes the
 * `data-slot="indicator"` SVG, hidden from assistive technologies, with both marks, which the field
 * recipe shows one at a time. The text carries `data-slot="label"`.
 */
export default function ICheckbox({
	id,
	name,
	value,
	disabled,
	required,
	readonly,
	indeterminate,
	color,
	size = "md",
	label,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid,
	...rest
}: CheckboxProps) {
	defineOptions({ inheritAttrs: false });
	const checked = defineModel<boolean>("checked", { default: false });
	const slots = defineSlots<{ default?(): Element }>();

	return (
		<ICheckboxBase class={checkboxRecipe({ size })} data-size={size}>
			<ICheckboxControlBase
				{...rest}
				class={checkboxFieldRecipe({ color, size })}
				id={id}
				name={name}
				value={value}
				disabled={disabled}
				required={required}
				readonly={readonly}
				indeterminate={indeterminate}
				ariaLabel={ariaLabel}
				ariaDescribedby={ariaDescribedby}
				ariaInvalid={ariaInvalid}
				v-model:checked={checked.value}
			/>
			<svg data-slot="indicator" viewBox="0 0 16 16" aria-hidden="true">
				<path data-mark="check" d="M3.5 8.5 6.5 11.5 12.5 4.5" />
				<path data-mark="dash" d="M4 8h8" />
			</svg>
			<span class="checkbox-label" data-slot="label">
				{slots.default?.() ?? label}
			</span>
		</ICheckboxBase>
	);
}
