// A harness parent for the headless tag group, with no recipe. It owns the group's tags, drops one when
// the group fires `remove`, and emits `remove` with its value. `removable` is a removable group with a
// class of the page's own, `sized` has a size, `empty` has no tags, `own` has a second tag that's disabled on its own, in one group without and one with `leading` filled, and `item` fills the `item` slot
// with a tag of the page's own, whose button keeps `data-slot="remove"`.
import { defineEmits, ref } from "@uxfront/unframework";

import ITagGroupBase from "../../../src/components/tag-group/headless/ITagGroupBase.uf.tsx";

export default function TagGroupBaseCase({
	scenario = "removable",
}: {
	scenario?: "removable" | "sized" | "empty" | "item" | "own";
}) {
	const emit = defineEmits<{ remove: [value: string] }>();
	const tags = ref(
		scenario === "empty"
			? []
			: scenario === "own"
				? [
						{ value: "bug", label: "Bug" },
						{ value: "docs", label: "Docs", href: "#labels-docs", disabled: true },
					]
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
						item: (item) => (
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
			) : scenario === "own" ? (
				<>
					<ITagGroupBase label="Labels" tags={tags.value} removable={true} />
					<ITagGroupBase label="Labels with icons" tags={tags.value} removable={true}>
						{{
							leading: ({ tag }) => <svg viewBox="0 0 24 24" data-icon={tag.value} />,
						}}
					</ITagGroupBase>
				</>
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
