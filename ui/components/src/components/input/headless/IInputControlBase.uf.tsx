import {
	defineEmits,
	defineModel,
	isDev,
	onMounted,
	onUnmounted,
	useTemplateRef,
} from "@uxfront/unframework";

import { followReset, FORM_RESET_EVENT } from "../../../reset/reset";
import type { InputControlBaseProps } from "../types.ts";

// The native `<input>` control, one element for every text type, so a parent's attributes,
// listeners and ref fall through to it, and switching `type`, like a Show password button does,
// keeps the element, its focus and its value. A `<textarea>` is a component of its own, `ITextarea`.
//
// A form's reset puts back the value it was mounted with, and writes it to the model.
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
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let resets: AbortController | undefined;

	onMounted(() => {
		const field = control.value;
		if (field) {
			const first = value.value;
			resets = new AbortController();
			field.addEventListener(
				FORM_RESET_EVENT,
				() => {
					if (value.value !== first) value.value = first;
				},
				{ signal: resets.signal },
			);
			followReset(field, first, resets.signal);
		}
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

	onUnmounted(() => resets?.abort());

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
