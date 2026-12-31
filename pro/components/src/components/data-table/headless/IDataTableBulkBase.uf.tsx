import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { DataTableBulkBaseProps } from "../types.ts";
import { fill } from "./data";

// The bar of bulk actions: how many rows people selected, and what the app does with them. It's
// empty while none are, which `data-empty` says for a look.
//
// Give it the selection, and don't read that in the data table's own template. On Qwik, a slot called
// there redraws the whole table each time a box is pressed, and some rows' boxes keep their old state.
export default function IDataTableBulkBase({
	selected = [],
	selectedLabel = "{count} selected",
}: DataTableBulkBaseProps) {
	const slots = defineSlots<{
		/** The actions on the rows people selected, whose ids it's given. */
		actions?(props: { selected: Array<string> }): Element;
	}>();
	return (
		<div data-empty={selected.length === 0 ? "" : undefined}>
			{selected.length > 0 ? (
				<>
					<span data-slot="selected">{fill(selectedLabel, "count", String(selected.length))}</span>
					{slots.actions?.({ selected })}
				</>
			) : null}
		</div>
	);
}
