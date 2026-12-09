import { defineEmits, defineModel } from "@uxfront/unframework";

import type { InputTextareaBaseProps } from "../types.ts";

// The native `<textarea>` control. The styled Input renders it instead of `IInputControlBase` when
// `type` is `"textarea"`. `ITextareaControlBase` supersedes it, with rows, a count and growing with
// its text.
export default function IInputTextareaBase({
	id,
	name,
	placeholder,
	disabled = false,
	readonly = false,
	required = false,
	autocomplete,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
}: InputTextareaBaseProps) {
	// `focus` and `blur` fire as the native control gains and loses focus.
	const emit = defineEmits<{ focus: []; blur: [] }>();
	// The value, a model, so a parent can bind it.
	const value = defineModel<string>("value", { default: "" });

	return (
		<textarea
			class="input-field"
			data-slot="control"
			id={id}
			name={name}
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
