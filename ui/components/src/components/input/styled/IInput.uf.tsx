import { defineEmits, defineModel, defineOptions, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import {
	inputActionsRecipe,
	inputPrefixRecipe,
	inputRecipe,
	inputSuffixRecipe,
} from "virtual:styleframe";

import IInputBase from "../headless/IInputBase.uf.tsx";
import IInputControlBase from "../headless/IInputControlBase.uf.tsx";
import IInputPrefixBase from "../headless/IInputPrefixBase.uf.tsx";
import IInputSuffixBase from "../headless/IInputSuffixBase.uf.tsx";
import IInputTextareaBase from "../headless/IInputTextareaBase.uf.tsx";
import type { InputProps } from "../types.ts";

/**
 * The styled Input: a complete field that composes the shell, the native control and its optional
 * parts, styled together. `leading` and `trailing` hold an icon or text before and after the value,
 * like a currency or a unit, hidden from assistive technologies, so the label or the hint repeats
 * them. `actions` holds buttons that act on the value, like Show password, which `Tab` reaches after
 * the control. `prefix` and `suffix` still fill `leading` and `trailing`. Each part renders only when
 * its slot is filled.
 *
 * `value` binds through to the control. A consumer's `class` and `style` stay on the root, and every
 * other attribute, listener and ref lands on the `<input>`. The root mirrors `size` as `data-size`,
 * and the parts carry `data-slot="leading"`, `"control"`, `"trailing"` and `"actions"`. A press on
 * the field's icons or padding focuses the control. `ariaInvalid`, or `invalid`, which it
 * supersedes, sets `aria-invalid="true"` and the error border together. `type="textarea"` still
 * renders a `<textarea>`, which `ITextarea` supersedes. To attach controls outside the field, wrap
 * them in `IFieldGroup`.
 */
export default function IInput({
	id,
	name,
	type,
	placeholder,
	disabled,
	readonly,
	color,
	variant,
	size = "md",
	invalid,
	required,
	autocomplete,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid,
	...rest
}: InputProps) {
	defineOptions({ inheritAttrs: false });
	const emit = defineEmits<{ focus: []; blur: [] }>();
	const value = defineModel<string>("value", { default: "" });
	const slots = defineSlots<{
		leading?(): Element;
		trailing?(): Element;
		actions?(): Element;
		prefix?(): Element;
		suffix?(): Element;
	}>();

	return (
		<IInputBase
			class={inputRecipe({ color, variant, size, invalid, disabled, readonly })}
			data-size={size}
		>
			{slots.leading || slots.prefix ? (
				<IInputPrefixBase class={inputPrefixRecipe({ size })}>
					{slots.leading?.()}
					{slots.prefix?.()}
				</IInputPrefixBase>
			) : null}
			{type === "textarea" ? (
				<IInputTextareaBase
					id={id}
					name={name}
					v-model:value={value.value}
					placeholder={placeholder}
					disabled={disabled}
					readonly={readonly}
					required={required}
					autocomplete={autocomplete}
					ariaLabel={ariaLabel}
					ariaDescribedby={ariaDescribedby}
					ariaInvalid={ariaInvalid || invalid === true || invalid === "true"}
					onFocus={() => emit("focus")}
					onBlur={() => emit("blur")}
				/>
			) : (
				<IInputControlBase
					{...rest}
					id={id}
					name={name}
					type={type}
					v-model:value={value.value}
					placeholder={placeholder}
					disabled={disabled}
					readonly={readonly}
					required={required}
					autocomplete={autocomplete}
					ariaLabel={ariaLabel}
					ariaDescribedby={ariaDescribedby}
					ariaInvalid={ariaInvalid || invalid === true || invalid === "true"}
					onFocus={() => emit("focus")}
					onBlur={() => emit("blur")}
				/>
			)}
			{slots.trailing || slots.suffix ? (
				<IInputSuffixBase class={inputSuffixRecipe({ size })}>
					{slots.trailing?.()}
					{slots.suffix?.()}
				</IInputSuffixBase>
			) : null}
			{slots.actions ? (
				<span class={inputActionsRecipe({ size })} data-slot="actions">
					{slots.actions?.()}
				</span>
			) : null}
		</IInputBase>
	);
}
