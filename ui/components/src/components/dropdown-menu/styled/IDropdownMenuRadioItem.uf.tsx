import { defineEmits, defineSlots, inject, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { dropdownMenuItemRecipe } from "virtual:styleframe";

import IDropdownMenuRadioItemBase from "../headless/IDropdownMenuRadioItemBase.uf.tsx";
import type { DropdownMenuLook, DropdownMenuRadioItemProps } from "../types.ts";
import { DropdownMenuLookKey } from "./IDropdownMenu.uf.tsx";

/**
 * The styled radio item: the headless one with the theme's item recipe, in the look of the menu it's
 * in. The recipe draws its dot.
 */
export default function IDropdownMenuRadioItem({
	value,
	disabled = false,
}: DropdownMenuRadioItemProps) {
	const emit = defineEmits<{ select: [] }>();
	const slots = defineSlots<{ default?(): Element }>();
	const fallback = ref<DropdownMenuLook>({ color: "neutral", variant: "solid", size: "md" });
	const look = inject(DropdownMenuLookKey, fallback);

	return (
		<IDropdownMenuRadioItemBase
			class={dropdownMenuItemRecipe({
				color: look.value.color,
				variant: look.value.variant,
				size: look.value.size,
			})}
			value={value}
			disabled={disabled}
			onSelect={() => emit("select")}
		>
			{{ default: () => slots.default?.() }}
		</IDropdownMenuRadioItemBase>
	);
}
