import { defineEmits, defineModel, defineSlots, inject, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { dropdownMenuItemRecipe } from "virtual:styleframe";

import IDropdownMenuCheckboxItemBase from "../headless/IDropdownMenuCheckboxItemBase.uf.tsx";
import type { DropdownMenuCheckboxItemProps, DropdownMenuLook } from "../types.ts";
import { DropdownMenuLookKey } from "./IDropdownMenu.uf.tsx";

/**
 * The styled checkbox item: the headless one with the theme's item recipe, in the look of the menu
 * it's in. The recipe draws its check.
 */
export default function IDropdownMenuCheckboxItem({
	disabled = false,
	shortcut,
}: DropdownMenuCheckboxItemProps) {
	const emit = defineEmits<{ select: [] }>();
	const checked = defineModel<boolean>("checked", { default: false });
	const slots = defineSlots<{ default?(): Element }>();
	const fallback = ref<DropdownMenuLook>({ color: "neutral", variant: "solid", size: "md" });
	const look = inject(DropdownMenuLookKey, fallback);

	return (
		<IDropdownMenuCheckboxItemBase
			class={dropdownMenuItemRecipe({
				color: look.value.color,
				variant: look.value.variant,
				size: look.value.size,
			})}
			disabled={disabled}
			shortcut={shortcut}
			v-model:checked={checked.value}
			onSelect={() => emit("select")}
		>
			{{ default: () => slots.default?.() }}
		</IDropdownMenuCheckboxItemBase>
	);
}
