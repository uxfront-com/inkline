import { defineEmits, defineSlots, inject, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { closeFromItem } from "../../../options/menu";
import type { DropdownMenuItemProps } from "../types.ts";
import { DropdownMenuIdKey } from "./IDropdownMenuBase.uf.tsx";

// An item that runs an action, like "Edit". A `<button>`, so `Enter` and `Space` click it, with
// `tabindex="-1"`, so only the trigger is in the tab order and the arrow keys move between items. It's
// disabled with `aria-disabled`, never `disabled`, so it stays focusable and screen readers say it's
// there.
//
// Its own click handler runs it, in one order on every target: focus goes to the trigger, the menu
// closes, then `select` fires. Its shortcut's id is built from the menu's and the shortcut's words,
// so two items with the same shortcut in one menu get the same id.
export default function IDropdownMenuItemBase({
	disabled = false,
	destructive = false,
	shortcut,
}: DropdownMenuItemProps) {
	/** It ran, from a click, a tap, `Enter` or `Space`. Never while it's disabled. */
	const emit = defineEmits<{ select: [] }>();
	const slots = defineSlots<{
		/** Its label, which is its whole name, like "Edit". */
		default?(): Element;
		/** An icon before the label, hidden from assistive technologies, since the label says it all. */
		leading?(): Element;
	}>();
	const fallback = ref("");
	const menuId = inject(DropdownMenuIdKey, fallback);

	return (
		<button
			type="button"
			role="menuitem"
			tabindex="-1"
			data-slot="item"
			aria-disabled={disabled ? "true" : undefined}
			aria-describedby={
				shortcut ? `${menuId.value}-shortcut-${shortcut.trim().replaceAll(/\s+/g, "-")}` : undefined
			}
			data-destructive={destructive ? "" : undefined}
			onClick={(event: MouseEvent) => {
				if (disabled) return;
				closeFromItem(event.currentTarget as HTMLElement);
				emit("select");
			}}
		>
			<span data-slot="mark" aria-hidden="true" />
			{slots.leading ? (
				<span data-slot="icon" aria-hidden="true">
					{slots.leading?.()}
				</span>
			) : null}
			<span data-slot="label">{slots.default?.()}</span>
			{/* Hidden, so it isn't part of the name, which voice control users say, and read as the
			    description, which `aria-describedby` takes from hidden text too. */}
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
