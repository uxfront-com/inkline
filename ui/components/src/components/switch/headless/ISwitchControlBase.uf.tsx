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
import type { SwitchControlBaseProps } from "../types.ts";

// The native toggle: an `<input type="checkbox">`, which `.switch-field` lays, invisible, over the
// styled Switch's track. `role="switch"` announces it as a switch that's on or off, from the
// checkbox's own checked state. The browser toggles it on Space, and Enter doesn't toggle it, as on
// a native checkbox.
//
// Read-only: a click handler cancels the click while the element carries `aria-readonly`. A pointer
// click and Space both toggle through a click, so one guard covers them, and a cancelled
// click fires no `change`. Focus and form submission still work, unlike `disabled`. The handler
// reads only the element, so Qwik can run it synchronously. React fires its `change` from the click
// itself, though, before the click is cancelled, so the box binds a local `state`, which writes the
// model only while the control isn't read-only, and goes back to the model's value otherwise. It writes
// the model only when the two differ, so a parent's own change, which the first watcher copies into
// `state`, doesn't come back to the parent as a change the control made.
//
// A form's reset puts back the value it was mounted with, and writes it to the model.
//
// In development, it warns once it's mounted when nothing names it: no label with text, no
// `aria-label` and no `aria-labelledby`. The styled Switch always wraps the control in a `<label>`, so
// an empty one doesn't count.
export default function ISwitchControlBase({
	id,
	name,
	// A checkbox's own default, which Svelte would otherwise write as "" when it's unset.
	value = "on",
	disabled = false,
	required = false,
	readonly = false,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
}: SwitchControlBaseProps) {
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
	watch(
		() => state.value,
		(next) => {
			if (readonly) state.value = checked.value;
			else if (next !== checked.value) checked.value = next;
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
		if (isDev) {
			const el = control.value;
			const named =
				Array.from(el?.labels ?? []).some((label) => label.textContent?.trim()) ||
				el?.hasAttribute("aria-label") ||
				el?.hasAttribute("aria-labelledby");
			if (el && !named) {
				console.warn(
					"[ISwitch] has no accessible name: give it a label, or an `ariaLabel` that names the setting.",
					el,
				);
			}
		}
	});

	onUnmounted(() => resets?.abort());

	return (
		<input
			ref={control}
			data-slot="control"
			type="checkbox"
			role="switch"
			id={id}
			name={name}
			value={value}
			v-model={state.value}
			aria-readonly={readonly ? "true" : undefined}
			aria-label={ariaLabel}
			aria-describedby={ariaDescribedby}
			aria-invalid={ariaInvalid ? "true" : undefined}
			disabled={disabled}
			required={required}
			onClick={(event: MouseEvent) => {
				if ((event.currentTarget as HTMLElement).getAttribute("aria-readonly") === "true") {
					event.preventDefault();
				}
			}}
		/>
	);
}
