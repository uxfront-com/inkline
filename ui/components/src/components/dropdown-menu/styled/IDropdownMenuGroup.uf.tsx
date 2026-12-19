import { defineSlots, inject, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { dropdownMenuLabelRecipe } from "virtual:styleframe";

import { DropdownMenuIdKey } from "../headless/IDropdownMenuBase.uf.tsx";
import IDropdownMenuGroupBase from "../headless/IDropdownMenuGroupBase.uf.tsx";
import type { DropdownMenuGroupProps, DropdownMenuLook } from "../types.ts";
import { DropdownMenuLookKey } from "./IDropdownMenu.uf.tsx";

/**
 * The styled group: the headless one, with the theme's label recipe on its heading, in the look of
 * the menu it's in.
 */
export default function IDropdownMenuGroup({ label }: DropdownMenuGroupProps) {
	const slots = defineSlots<{ default?(): Element }>();
	const fallbackLook = ref<DropdownMenuLook>({ color: "neutral", variant: "solid", size: "md" });
	const look = inject(DropdownMenuLookKey, fallbackLook);
	const fallbackId = ref("");
	const menuId = inject(DropdownMenuIdKey, fallbackId);

	return (
		<IDropdownMenuGroupBase label={label}>
			{{
				default: () => slots.default?.(),
				heading: () => (
					<div
						class={dropdownMenuLabelRecipe({ color: look.value.color, size: look.value.size })}
						id={label ? `${menuId.value}-group-${label.trim().replaceAll(/\s+/g, "-")}` : undefined}
						data-slot="group-label"
						aria-hidden="true"
					>
						{label}
					</div>
				),
			}}
		</IDropdownMenuGroupBase>
	);
}
