import { defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { ToggleGroupItemBaseProps } from "../types.ts";
import { isOn, toggled } from "../value";

// One item of a group with several on: a native button whose `aria-pressed` says whether it's on. Each
// button of a group binds the same `value`, an array of what's on, and a press gives it a new array.
export default function IToggleGroupButtonBase({
	option,
	label,
	disabled = false,
}: ToggleGroupItemBaseProps) {
	const value = defineModel<string | Array<string>>("value", { default: [] });
	const slots = defineSlots<{ default?(): Element }>();

	function toggle() {
		value.value = toggled(value.value, option);
	}

	return (
		<button
			type="button"
			data-slot="item"
			disabled={disabled}
			aria-pressed={isOn(value.value, option)}
			onClick={() => toggle()}
		>
			{slots.default?.() ?? label}
		</button>
	);
}
