import {
	defineModel,
	isDev,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";

import { followReset, FORM_RESET_EVENT } from "../../../reset/reset";
import type { CheckboxControlBaseProps } from "../types.ts";

// The native `<input type="checkbox">` control. `checked` is a model, so a parent can bind it.
//
// `indeterminate` is a DOM property with no attribute, so the component sets it on the element once
// it's mounted, and again whenever the prop changes. It
// drives the recipe's `:indeterminate` box and the element's implicit `aria-checked="mixed"`.
//
// A checkbox ignores the HTML `readonly` attribute, so read-only is `aria-readonly`, and the click
// handler cancels the click while the element carries it. A click that's cancelled toggles nothing
// and fires no `change`. The handler reads only the element, so Qwik can run it synchronously,
// before the browser toggles the box. React fires its `change` from the click itself, though, before
// the click is cancelled, so the box binds a local `state`, which writes the model only while the
// control isn't read-only, and goes back to the model's value otherwise. It writes the model only
// when the two differ, so a parent's own change, which the first watcher copies into `state`, doesn't
// come back to the parent as a change the control made.
//
// A form's reset puts back the value it was mounted with, and writes it to the model.
//
// In development, it warns once it's mounted when nothing names it: no label with text, no
// `aria-label` and no `aria-labelledby`. The styled Checkbox always wraps the control in a `<label>`,
// so an empty one doesn't count.
export default function ICheckboxControlBase({
	id,
	name,
	// A checkbox's own default, which Svelte would otherwise write as "" when it's unset.
	value = "on",
	disabled = false,
	required = false,
	readonly = false,
	indeterminate = false,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
}: CheckboxControlBaseProps) {
	const checked = defineModel<boolean>("checked", { default: false });
	const state = ref(checked.value);
	const control = useTemplateRef<HTMLInputElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let resets: AbortController | undefined;

	watch(
		() => checked.value,
		(next) => {
			state.value = next;
		},
	);
	// It reads the live value, which the watcher above has just put right, so keep the two in this order.
	// React hands a watcher the last render's value, which looks like a press when `checked` changes twice.
	watch(
		() => state.value,
		() => {
			if (readonly) state.value = checked.value;
			else if (state.value !== checked.value) checked.value = state.value;
		},
	);

	onMounted(() => {
		const field = control.value;
		if (field) {
			const first = checked.value;
			resets = new AbortController();
			field.addEventListener(
				FORM_RESET_EVENT,
				() => {
					if (checked.value !== first) checked.value = first;
				},
				{ signal: resets.signal },
			);
			followReset(field, first, resets.signal);
		}
		if (control.value) control.value.indeterminate = indeterminate;
		if (isDev) {
			const el = control.value;
			const named =
				Array.from(el?.labels ?? []).some((label) => label.textContent?.trim()) ||
				el?.hasAttribute("aria-label") ||
				el?.hasAttribute("aria-labelledby");
			if (el && !named) {
				console.warn(
					"[ICheckbox] has no accessible name: give it a label, or an `ariaLabel` that names the option.",
					el,
				);
			}
		}
	});
	watch(
		() => indeterminate,
		(next) => {
			if (control.value) control.value.indeterminate = next;
		},
		{ flush: "post" },
	);

	onUnmounted(() => resets?.abort());

	return (
		<input
			ref={control}
			data-slot="box"
			type="checkbox"
			id={id}
			name={name}
			value={value}
			v-model={state.value}
			disabled={disabled}
			required={required}
			aria-readonly={readonly ? "true" : undefined}
			aria-label={ariaLabel}
			aria-describedby={ariaDescribedby}
			aria-invalid={ariaInvalid ? "true" : undefined}
			onClick={(event: MouseEvent) => {
				if ((event.currentTarget as HTMLElement).getAttribute("aria-readonly") === "true") {
					event.preventDefault();
				}
			}}
		/>
	);
}
