import { defineSlots, inject, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { DropdownMenuGroupProps } from "../types.ts";
import { DropdownMenuIdKey } from "./IDropdownMenuBase.uf.tsx";

// A group of items, named by the heading over them when it has a `label`. The heading's id is built
// from the menu's and the label's words, so two groups with the same label in one menu get the same
// id. The `heading` slot replaces the heading's whole element, so a styled group can give it a class:
// one of yours keeps the id, `<menu id>-group-<label>`, and `data-slot="group-label"`.
export default function IDropdownMenuGroupBase({ label }: DropdownMenuGroupProps) {
	const slots = defineSlots<{
		/** Its items. */
		default?(): Element;
		/** The heading, in place of the plain one. */
		heading?(): Element;
	}>();
	const fallback = ref("");
	const menuId = inject(DropdownMenuIdKey, fallback);

	return (
		<div
			role="group"
			data-slot="group"
			aria-labelledby={
				label ? `${menuId.value}-group-${label.trim().replaceAll(/\s+/g, "-")}` : undefined
			}
		>
			{/* Shown, and the group's name, but hidden from assistive technologies, which would read it
			    twice: once as text and again as the group's name. */}
			{label
				? (slots.heading?.() ?? (
						<div
							id={
								label ? `${menuId.value}-group-${label.trim().replaceAll(/\s+/g, "-")}` : undefined
							}
							data-slot="group-label"
							aria-hidden="true"
						>
							{label}
						</div>
					))
				: null}
			{slots.default?.()}
		</div>
	);
}
