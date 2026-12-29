import { defineModel, onMounted, onUnmounted, useTemplateRef } from "@uxfront/unframework";

import { followReset, FORM_RESET_EVENT } from "../../../reset/reset";
import type { RadioFieldBaseProps } from "../types.ts";

// The native `<input type="radio">` control. A native radio gives `role="radio"`, arrow-key
// selection and single selection among the radios that share a `name`. Each radio of a group binds
// the same `selected` model, which holds the value of the radio that's checked, as a native radio
// group's `v-model` does.
//
// A radio ignores the HTML `readonly` attribute, so a read-only radio carries `data-readonly`, and its
// click handler cancels the click while the element carries it. A click, Space and the arrow keys all
// select through a click, so a cancelled one selects nothing. The handler reads only the element, so
// Qwik can run it synchronously. The read-only `radiogroup` around the radios announces the state,
// since `aria-readonly` isn't allowed on a radio.
//
// The browser checks a radio before it dispatches the click, and React reads that as a change, and
// writes the model, even when the click is cancelled. So a read-only radio unchecks itself in the
// click's capture phase, before React reads it, and the browser checks the previous radio again when
// the click is cancelled. The radio that holds the selection carries `data-selected` and keeps its
// state: Qwik may run the capture listener after the click, once the browser has checked it again.
//
// A form's reset puts back the radio that was on when they were mounted, and writes it to the model.
export default function IRadioFieldBase({
	id,
	name,
	value = "",
	disabled = false,
	required = false,
	readonly = false,
}: RadioFieldBaseProps) {
	const selected = defineModel<string>("selected");
	const radio = useTemplateRef<HTMLInputElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let resets: AbortController | undefined;

	onMounted(() => {
		const field = radio.value;
		if (field) {
			const first = selected.value;
			resets = new AbortController();
			field.addEventListener(
				FORM_RESET_EVENT,
				() => {
					if (selected.value !== first) selected.value = first;
				},
				{ signal: resets.signal },
			);
			followReset(field, first === value, resets.signal);
		}
	});

	onUnmounted(() => resets?.abort());

	return (
		<input
			ref={radio}
			type="radio"
			id={id}
			name={name}
			value={value}
			v-model={selected.value}
			disabled={disabled}
			required={required}
			data-readonly={readonly ? "true" : undefined}
			data-selected={readonly && selected.value === value ? "true" : undefined}
			onClickCapture={(event: MouseEvent) => {
				const control = event.currentTarget as HTMLInputElement;
				if (
					control.getAttribute("data-readonly") === "true" &&
					control.getAttribute("data-selected") !== "true"
				) {
					control.checked = false;
				}
			}}
			onClick={(event: MouseEvent) => {
				if ((event.currentTarget as HTMLElement).getAttribute("data-readonly") === "true") {
					event.preventDefault();
				}
			}}
		/>
	);
}
