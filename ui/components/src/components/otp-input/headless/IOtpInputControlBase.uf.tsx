import {
	defineEmits,
	defineModel,
	isDev,
	onMounted,
	onUnmounted,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";

import { followReset, FORM_RESET_EVENT } from "../../../reset/reset";
import { settleCode } from "../code";
import type { OtpInputControlBaseProps } from "../types.ts";

// The native `<input>` that holds the whole code, inside an `IOtpInputBase`, so a parent's attributes,
// listeners and ref fall through to it. Its own text is what people see, spaced out over the cells, so
// typing, paste, undo, autofill and screen readers meet one ordinary text field.
//
// It has no `maxlength`, which would cut `123 456` before the space comes out, and no `pattern`.
//
// A form's reset puts back the value it was mounted with, and writes it to the model.
//
// In development, it warns once it's mounted when nothing names it: no label with text, no
// `aria-label` and no `aria-labelledby`.
export default function IOtpInputControlBase({
	id,
	name,
	characters = "digits",
	disabled = false,
	readonly = false,
	required = false,
	autocomplete = "one-time-code",
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
}: OtpInputControlBaseProps) {
	// `focus` and `blur` fire as the native control gains and loses focus.
	const emit = defineEmits<{ focus: []; blur: [] }>();
	// The code, with no spaces or dashes, a model, so a parent can bind it.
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
		const el = control.value;
		if (el) settleCode(el, value.value, el.value);
		if (isDev) {
			const named =
				Array.from(el?.labels ?? []).some((label) => label.textContent?.trim()) ||
				el?.hasAttribute("aria-label") ||
				el?.hasAttribute("aria-labelledby");
			if (el && !named) {
				console.warn("[IOtpInput] has no accessible name: give it a <label for>.", el);
			}
		}
	});

	// Once a value the app set is in the page.
	watch(
		() => value.value,
		(next) => {
			if (control.value) settleCode(control.value, next);
		},
		{ flush: "post" },
	);

	onUnmounted(() => resets?.abort());

	return (
		<input
			ref={control}
			data-slot="control"
			type="text"
			id={id}
			name={name}
			inputmode={characters === "digits" ? "numeric" : "text"}
			autocomplete={autocomplete}
			autocapitalize={characters === "digits" ? "off" : "characters"}
			spellcheck="false"
			dir="ltr"
			v-model={value.value}
			disabled={disabled}
			readonly={readonly}
			required={required}
			aria-label={ariaLabel}
			aria-describedby={ariaDescribedby}
			aria-invalid={ariaInvalid ? "true" : undefined}
			onFocus={() => emit("focus")}
			onBlur={() => emit("blur")}
		/>
	);
}
