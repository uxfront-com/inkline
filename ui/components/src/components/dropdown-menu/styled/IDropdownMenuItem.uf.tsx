import { defineEmits, defineSlots, inject, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { dropdownMenuItemRecipe } from "virtual:styleframe";

import IDropdownMenuItemBase from "../headless/IDropdownMenuItemBase.uf.tsx";
import type { DropdownMenuItemProps, DropdownMenuLook } from "../types.ts";
import { DropdownMenuLookKey } from "./IDropdownMenu.uf.tsx";

/**
 * The styled Dropdown Menu item: the headless item with the theme's item recipe, in the look of the
 * menu it's in. `leading` takes an icon, which is decorative.
 */
export default function IDropdownMenuItem({
	disabled = false,
	destructive = false,
	shortcut,
}: DropdownMenuItemProps) {
	const emit = defineEmits<{ select: [] }>();
	const slots = defineSlots<{ default?(): Element; leading?(): Element }>();
	const fallback = ref<DropdownMenuLook>({ color: "neutral", variant: "solid", size: "md" });
	const look = inject(DropdownMenuLookKey, fallback);

	return (
		<IDropdownMenuItemBase
			class={dropdownMenuItemRecipe({
				color: look.value.color,
				variant: look.value.variant,
				size: look.value.size,
			})}
			disabled={disabled}
			destructive={destructive}
			shortcut={shortcut}
			onSelect={() => emit("select")}
		>
			{{ default: () => slots.default?.(), leading: slots.leading }}
		</IDropdownMenuItemBase>
	);
}
