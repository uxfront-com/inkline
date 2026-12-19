import { computed, defineEmits, defineModel, defineSlots, provide } from "@uxfront/unframework";
import type { Element, InjectionKey, Ref } from "@uxfront/unframework";
import { dropdownMenuRecipe } from "virtual:styleframe";

import IDropdownMenuBase from "../headless/IDropdownMenuBase.uf.tsx";
import type { DropdownMenuCloseReason, DropdownMenuProps } from "../types.ts";

/**
 * The look the menu gives its items, group labels and separators: `DropdownMenuLook`, written out,
 * since Angular's output keeps no type this file imports for a declaration outside the component.
 */
export const DropdownMenuLookKey: InjectionKey<
	Ref<{
		color: "light" | "dark" | "neutral";
		variant: "solid" | "soft" | "subtle";
		size: "sm" | "md" | "lg";
	}>
> = Symbol("dropdown-menu.look");

/**
 * The menu's `id`, which its group labels build theirs from. It's the headless key's twin, since
 * `inkline add` copies the styled files, which import nothing from the package but its components.
 */
export const StyledDropdownMenuIdKey: InjectionKey<Ref<string>> = Symbol("dropdown-menu.styled-id");

/**
 * The styled Dropdown Menu: the headless menu with the theme's recipe, whose `color`, `variant` and
 * `size` its items, group labels and separators follow. Render it right after its trigger, a Button
 * whose `popovertarget` is the menu's `id`, with `ariaHaspopup="menu"`.
 */
export default function IDropdownMenu({
	id,
	placement = "bottom",
	color = "neutral",
	variant = "solid",
	size = "md",
}: DropdownMenuProps) {
	const emit = defineEmits<{
		close: [reason: "escape" | "outside" | "select" | "tab" | "trigger" | "closed"];
	}>();
	const open = defineModel<boolean>("open", { default: false });
	const slots = defineSlots<{ default?(): Element }>();
	const look = computed(() => ({ color, variant, size }));
	provide(DropdownMenuLookKey, look);
	const menuId = computed(() => id);
	provide(StyledDropdownMenuIdKey, menuId);

	return (
		<IDropdownMenuBase
			class={dropdownMenuRecipe({ color, variant, size })}
			id={id}
			placement={placement}
			v-model:open={open.value}
			onClose={(reason: DropdownMenuCloseReason) => emit("close", reason)}
		>
			{{ default: () => slots.default?.() }}
		</IDropdownMenuBase>
	);
}
