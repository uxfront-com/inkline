import { computed, defineEmits, defineSlots, provide } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { contextMenuRecipe } from "virtual:styleframe";

import {
	DropdownMenuLookKey,
	StyledDropdownMenuIdKey,
} from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IContextMenuBase from "../headless/IContextMenuBase.uf.tsx";
import type { ContextMenuCloseReason, ContextMenuProps } from "../types.ts";

/**
 * The styled Context Menu: the headless menu with the theme's recipe, whose `color`, `variant` and
 * `size` its items, group labels and separators follow. They're the Dropdown Menu's own, so it has the
 * `dropdown-menu` class too, which their styles look for. `area` is the `id` of the element that holds
 * its things.
 */
export default function IContextMenu({
	id,
	area,
	label,
	color = "neutral",
	variant = "solid",
	size = "md",
}: ContextMenuProps) {
	const emit = defineEmits<{
		open: [value: string];
		close: [reason: "escape" | "outside" | "select" | "tab" | "closed"];
	}>();
	const slots = defineSlots<{ default?(): Element }>();
	const look = computed(() => ({ color, variant, size }));
	provide(DropdownMenuLookKey, look);
	const menuId = computed(() => id);
	provide(StyledDropdownMenuIdKey, menuId);

	return (
		<IContextMenuBase
			class={["dropdown-menu", contextMenuRecipe({ color, variant, size })]}
			id={id}
			area={area}
			label={label}
			onOpen={(value: string) => emit("open", value)}
			onClose={(reason: ContextMenuCloseReason) => emit("close", reason)}
		>
			{{ default: () => slots.default?.() }}
		</IContextMenuBase>
	);
}
