import { defineEmits, defineModel, isDev, onMounted, useTemplateRef } from "@uxfront/unframework";

import type { InputControlBaseProps } from "../types.ts";

// The native `<input>` control, one element for every text type, so a parent's attributes,
// listeners and ref fall through to it, and switching `type`, like a Show password button does,
// keeps the element, its focus and its value. The `<textarea>` variant is a sibling component,
// `IInputTextareaBase`.
//
// In development, it warns once it's mounted when nothing names it: no label with text, no
// `aria-label` and no `aria-labelledby`.
export default function IInputControlBase({
	id,
	name,
	type = "text",
	placeholder,
	disabled = false,
	readonly = false,
	required = false,
	autocomplete,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
}: InputControlBaseProps) {
	// `focus` and `blur` fire as the native control gains and loses focus.
	const emit = defineEmits<{ focus: []; blur: [] }>();
	// The value, a model, so a parent can bind it.
	const value = defineModel<string>("value", { default: "" });
	const control = useTemplateRef<HTMLInputElement>();

	onMounted(() => {
		if (isDev) {
			const el = control.value;
			const named =
				Array.from(el?.labels ?? []).some((label) => label.textContent?.trim()) ||
				el?.hasAttribute("aria-label") ||
				el?.hasAttribute("aria-labelledby");
			if (el && !named) {
				console.warn(
					"[IInput] has no accessible name: give it a <label for>, or an `ariaLabel` for a search.",
					el,
				);
			}
		}
	});

	return (
		<input
			ref={control}
			class="input-field"
			data-slot="control"
			id={id}
			name={name}
			type={type}
			v-model={value.value}
			placeholder={placeholder}
			disabled={disabled}
			readonly={readonly}
			required={required}
			autocomplete={autocomplete}
			aria-label={ariaLabel}
			aria-describedby={ariaDescribedby}
			aria-invalid={ariaInvalid ? "true" : undefined}
			onFocus={() => emit("focus")}
			onBlur={() => emit("blur")}
		/>
	);
}
