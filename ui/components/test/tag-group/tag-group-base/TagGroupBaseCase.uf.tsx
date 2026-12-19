// A harness parent for the headless tag group, with no recipe. It owns the group's tags, drops one when
// the group fires `remove`, and emits `remove` with its value. `removable` is a removable group with a
// class of the page's own, `sized` has a size, `empty` has no tags, and `item` fills the `item` slot
// with a tag of the page's own, whose button keeps `data-slot="remove"`.
import { defineEmits, ref } from "@uxfront/unframework";

import ITagGroupBase from "../../../src/components/tag-group/headless/ITagGroupBase.uf.tsx";

export default function TagGroupBaseCase({
	scenario = "removable",
}: {
	scenario?: "removable" | "sized" | "empty" | "item";
}) {
	const emit = defineEmits<{ remove: [value: string] }>();
	const tags = ref(
		scenario === "empty"
			? []
			: [
					{ value: "bug", label: "Bug" },
					{ value: "docs", label: "Docs" },
				],
	);

	function onRemove(value: string) {
		emit("remove", value);
		tags.value = tags.value.filter((tag) => tag.value !== value);
	}

	return (
		<div>
			{scenario === "item" ? (
				<ITagGroupBase
					label="Labels"
					tags={tags.value}
					removable={true}
					onRemove={(tag: { value: string }) => onRemove(tag.value)}
				>
					{{
						item: (item: { tag: { label: string }; removable: boolean; removeLabel: string }) => (
							<span class="my-tag">
								{item.tag.label}
								{item.removable ? (
									<button type="button" data-slot="remove" aria-label={item.removeLabel}>
										x
									</button>
								) : null}
							</span>
						),
					}}
				</ITagGroupBase>
			) : (
				<ITagGroupBase
					class="mine"
					label="Labels"
					tags={tags.value}
					size={scenario === "sized" ? "lg" : undefined}
					removable={scenario === "removable"}
					onRemove={(tag: { value: string }) => onRemove(tag.value)}
				/>
			)}
		</div>
	);
}
