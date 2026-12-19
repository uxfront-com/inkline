import { defineModel, defineSlots, inject, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { dropdownMenuLabelRecipe } from "virtual:styleframe";

import { DropdownMenuIdKey } from "../headless/IDropdownMenuBase.uf.tsx";
import IDropdownMenuRadioGroupBase from "../headless/IDropdownMenuRadioGroupBase.uf.tsx";
import type { DropdownMenuLook, DropdownMenuRadioGroupProps } from "../types.ts";
import { DropdownMenuLookKey } from "./IDropdownMenu.uf.tsx";

/**
 * The styled radio group: the headless one, with the theme's label recipe on its heading, in the look
 * of the menu it's in.
 */
export default function IDropdownMenuRadioGroup({ label }: DropdownMenuRadioGroupProps) {
	const value = defineModel<string>("value", { default: "" });
	const slots = defineSlots<{ default?(): Element }>();
	const fallbackLook = ref<DropdownMenuLook>({ color: "neutral", variant: "solid", size: "md" });
	const look = inject(DropdownMenuLookKey, fallbackLook);
	const fallbackId = ref("");
	const menuId = inject(DropdownMenuIdKey, fallbackId);

	return (
		<IDropdownMenuRadioGroupBase label={label} v-model:value={value.value}>
			{{
				default: () => slots.default?.(),
				heading: () => (
					<div
						class={dropdownMenuLabelRecipe({ color: look.value.color, size: look.value.size })}
						id={`${menuId.value}-group-${label.trim().replaceAll(/\s+/g, "-")}`}
						data-slot="group-label"
						aria-hidden="true"
					>
						{label}
					</div>
				),
			}}
		</IDropdownMenuRadioGroupBase>
	);
}
