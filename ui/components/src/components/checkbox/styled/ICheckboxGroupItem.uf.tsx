import { defineEmits, ref, watch } from "@uxfront/unframework";

import type { CheckboxGroupItemProps } from "../types.ts";
import ICheckbox from "./ICheckbox.uf.tsx";

/**
 * One box of the styled Checkbox Group: an `ICheckbox` that shows the `checked` it's given and asks
 * for a change with `checkedChange`, so the group can work each box out from its value. A model
 * binds only to a ref's value, never to whether a list holds an option, so the box binds a local
 * `state` that follows `checked`, and emits when a click makes the two differ.
 */
export default function ICheckboxGroupItem({
	name,
	value,
	indeterminate,
	ariaInvalid,
	color,
	size,
	label,
	checked = false,
}: CheckboxGroupItemProps) {
	const emit = defineEmits<{ checkedChange: [checked: boolean] }>();
	const state = ref(checked);

	watch(
		() => checked,
		(next) => {
			state.value = next;
		},
	);
	watch(
		() => state.value,
		(next) => {
			if (next !== checked) emit("checkedChange", next);
		},
	);

	return (
		<ICheckbox
			name={name}
			value={value}
			indeterminate={indeterminate}
			ariaInvalid={ariaInvalid}
			color={color}
			size={size}
			label={label}
			v-model:checked={state.value}
		/>
	);
}
