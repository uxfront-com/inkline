import { defineModel, isDev, onMounted, ref, useTemplateRef, watch } from "@uxfront/unframework";

import type { SwitchControlBaseProps } from "../types.ts";

// The native toggle: an `<input type="checkbox">`, which `.switch-field` lays, invisible, over the
// styled Switch's track. `role="switch"` and `aria-checked` announce it as a switch. The browser
// toggles it on Space, and the keydown handler clicks it on Enter, to complete the APG switch's
// keyboard map.
//
// Read-only: a click handler cancels the click while the element carries `aria-readonly`. A pointer
// click, Space and Enter all toggle through a click, so one guard covers them, and a cancelled
// click fires no `change`. Focus and form submission still work, unlike `disabled`. The handler
// reads only the element, so Qwik can run it synchronously. React fires its `change` from the click
// itself, though, before the click is cancelled, so the box binds a local `state`, which writes the
// model only while the control isn't read-only, and goes back to the model's value otherwise. It writes
// the model only when the two differ, so a parent's own change, which the first watcher copies into
// `state`, doesn't come back to the parent as a change the control made.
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
	readonly = false,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
}: SwitchControlBaseProps) {
	const checked = defineModel<boolean>("checked", { default: false });
	const state = ref(checked.value);
	const control = useTemplateRef<HTMLInputElement>();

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
			aria-checked={state.value ? "true" : "false"}
			aria-readonly={readonly ? "true" : undefined}
			aria-label={ariaLabel}
			aria-describedby={ariaDescribedby}
			aria-invalid={ariaInvalid ? "true" : undefined}
			disabled={disabled}
			onClick={(event: MouseEvent) => {
				if ((event.currentTarget as HTMLElement).getAttribute("aria-readonly") === "true") {
					event.preventDefault();
				}
			}}
			onKeydown={(event: KeyboardEvent) => {
				if (event.key === "Enter") (event.currentTarget as HTMLInputElement).click();
			}}
		/>
	);
}
