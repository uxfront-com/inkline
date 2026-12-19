import { defineEmits, defineModel, defineSlots, inject, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { DropdownMenuCheckboxItemProps } from "../types.ts";
import { DropdownMenuIdKey } from "./IDropdownMenuBase.uf.tsx";

// An item that turns an option on or off, like "Show archived". A click, a tap and `Space` toggle it
// and leave the menu open, so people can change several. `Enter` toggles it and closes the menu,
// which `layer.ts` does before it clicks the item. Its mark draws the check.
//
// `aria-checked` is always `true` or `false`, since a checkbox item with none is read as unchecked
// by some screen readers and as nothing by others.
export default function IDropdownMenuCheckboxItemBase({
	disabled = false,
	shortcut,
}: DropdownMenuCheckboxItemProps) {
	/** It toggled, from a click, a tap, `Enter` or `Space`. Never while it's disabled. */
	const emit = defineEmits<{ select: [] }>();
	/** Whether it's checked. Without a binding, the item keeps its own. */
	const checked = defineModel<boolean>("checked", { default: false });
	/** Its label, which is its whole name, like "Show archived". */
	const slots = defineSlots<{ default?(): Element }>();
	const fallback = ref("");
	const menuId = inject(DropdownMenuIdKey, fallback);

	return (
		<button
			type="button"
			role="menuitemcheckbox"
			tabindex="-1"
			data-slot="item"
			aria-checked={checked.value ? "true" : "false"}
			aria-disabled={disabled ? "true" : undefined}
			aria-describedby={
				shortcut ? `${menuId.value}-shortcut-${shortcut.trim().replaceAll(/\s+/g, "-")}` : undefined
			}
			onClick={() => {
				if (disabled) return;
				checked.value = !checked.value;
				emit("select");
			}}
		>
			<span data-slot="mark" aria-hidden="true" />
			<span data-slot="label">{slots.default?.()}</span>
			{shortcut ? (
				<kbd
					id={
						shortcut
							? `${menuId.value}-shortcut-${shortcut.trim().replaceAll(/\s+/g, "-")}`
							: undefined
					}
					data-slot="shortcut"
					aria-hidden="true"
				>
					{shortcut}
				</kbd>
			) : null}
		</button>
	);
}
