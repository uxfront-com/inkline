import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITagGroup from "../styled/ITagGroup.uf.tsx";
import type { TagGroupItem } from "../types.ts";

const ALL = [
	{ value: "bug", label: "Bug" },
	{ value: "docs", label: "Docs" },
	{ value: "accessibility", label: "Accessibility" },
];

/**
 * One group of removable labels, which drops a tag when its button is pressed, with every other prop
 * left to its default. Reset brings the tags back, and focus goes to it when no tag follows the one
 * removed.
 *
 * @category Components/Data Display/Tag Group
 */
export default function TagGroupPlayground() {
	const labels = ref([...ALL]);

	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:xs">
			<ITagGroup
				label="Labels"
				tags={labels.value}
				removable={true}
				emptyLabel="No labels"
				fallbackFocus="tag-group-playground-reset"
				onRemove={(tag: TagGroupItem) => {
					labels.value = labels.value.filter((other) => other.value !== tag.value);
				}}
			/>
			<IButton
				id="tag-group-playground-reset"
				size="xs"
				variant="ghost"
				label="Reset"
				onClick={() => {
					labels.value = [...ALL];
				}}
			/>
		</div>
	);
}
