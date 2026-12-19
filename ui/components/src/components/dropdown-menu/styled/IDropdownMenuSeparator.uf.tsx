import { inject, ref } from "@uxfront/unframework";
import { dropdownMenuSeparatorRecipe } from "virtual:styleframe";

import IDropdownMenuSeparatorBase from "../headless/IDropdownMenuSeparatorBase.uf.tsx";
import type { DropdownMenuLook } from "../types.ts";
import { DropdownMenuLookKey } from "./IDropdownMenu.uf.tsx";

/** The styled separator: the headless one with the theme's separator recipe, in the menu's color. */
export default function IDropdownMenuSeparator() {
	const fallback = ref<DropdownMenuLook>({ color: "neutral", variant: "solid", size: "md" });
	const look = inject(DropdownMenuLookKey, fallback);

	return (
		<IDropdownMenuSeparatorBase class={dropdownMenuSeparatorRecipe({ color: look.value.color })} />
	);
}
