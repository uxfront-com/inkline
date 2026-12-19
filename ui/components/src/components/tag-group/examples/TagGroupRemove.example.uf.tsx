import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITagGroup from "../styled/ITagGroup.uf.tsx";
import type { TagGroupItem } from "../types.ts";

const ALL = [
	{ value: "open", label: "Open" },
	{ value: "bug", label: "Bug" },
	{ value: "assigned", label: "Assigned to me" },
	{ value: "this-week", label: "This week" },
];

/**
 * A search's filters, which the example drops when their buttons are pressed. The group moves focus
 * to the next remove button, or to Reset, which it's given as `fallbackFocus`, and announces what
 * went.
 *
 * @category Components/Data Display/Tag Group
 */
export default function TagGroupRemove() {
	const filters = ref([...ALL]);

	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:xs">
			<ITagGroup
				label="Filters"
				tags={filters.value}
				removable={true}
				emptyLabel="No filters"
				fallbackFocus="tag-group-remove-reset"
				onRemove={(filter: TagGroupItem) => {
					filters.value = filters.value.filter((other) => other.value !== filter.value);
				}}
			/>
			<IButton
				id="tag-group-remove-reset"
				size="xs"
				variant="ghost"
				label="Reset"
				onClick={() => {
					filters.value = [...ALL];
				}}
			/>
		</div>
	);
}
