import { computed, defineEmits, defineSlots, inject, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { RADIO_CHECK_EVENT } from "../layer";
import type { DropdownMenuRadioItemProps } from "../types.ts";
import { DropdownMenuRadioValueKey } from "./IDropdownMenuRadioGroupBase.uf.tsx";

// One option of a radio group, like "Name". It's checked when its `value` is the group's. A click, a
// tap and `Space` check it and leave the menu open. `Enter` checks it and closes the menu, which
// `layer.ts` does before it clicks the item. Its mark draws the dot, and `data-value` holds its value.
export default function IDropdownMenuRadioItemBase({
	value,
	disabled = false,
}: DropdownMenuRadioItemProps) {
	/** It was checked, from a click, a tap, `Enter` or `Space`. Never while it's disabled. */
	const emit = defineEmits<{ select: [] }>();
	/** Its label, which is its whole name, like "Name". */
	const slots = defineSlots<{ default?(): Element }>();
	const fallback = ref("");
	const group = inject(DropdownMenuRadioValueKey, fallback);
	const checked = computed(() => group.value === value);

	return (
		<button
			type="button"
			role="menuitemradio"
			tabindex="-1"
			data-slot="item"
			data-value={value}
			aria-checked={checked.value ? "true" : "false"}
			aria-disabled={disabled ? "true" : undefined}
			onClick={(event: MouseEvent) => {
				if (disabled) return;
				(event.currentTarget as HTMLElement).dispatchEvent(
					new CustomEvent(RADIO_CHECK_EVENT, { bubbles: true, detail: value }),
				);
				emit("select");
			}}
		>
			<span data-slot="mark" aria-hidden="true" />
			<span data-slot="label">{slots.default?.()}</span>
		</button>
	);
}
