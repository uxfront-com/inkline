import {
	computed,
	defineModel,
	defineSlots,
	onMounted,
	useTemplateRef,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { ToggleGroupRadioBaseProps } from "../types.ts";

// One item of a group with one on: a native radio in the `<label>` that names it. The browser makes the
// radios that share a `name` one tab stop, moves between them with the arrow keys and sends the one
// that's on with a form. Each radio of a group binds the same `selected`, the value that's on.
//
// People can pick one before the script runs, so a radio that's on as it mounts becomes the value.
//
// Svelte empties its radios on a form's reset, so there `selected` reads `null` until the parent puts a
// value back. The styled group leaves that `null` out.
export default function IToggleGroupRadioBase({
	option,
	label,
	name,
	disabled = false,
}: ToggleGroupRadioBaseProps) {
	const selected = defineModel<string>("selected", { default: "" });
	const slots = defineSlots<{ default?(): Element }>();
	const control = useTemplateRef<HTMLInputElement>();

	onMounted(() => {
		if (control.value?.checked && selected.value !== option) {
			selected.value = option;
		}
	});

	return (
		<label data-slot="item">
			<input
				ref={control}
				type="radio"
				data-slot="control"
				name={name}
				value={option}
				disabled={disabled}
				v-model={selected.value}
			/>
			{slots.default?.() ?? label}
		</label>
	);
}
