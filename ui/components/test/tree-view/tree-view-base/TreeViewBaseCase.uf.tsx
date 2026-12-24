// A harness parent for the headless Tree View, with no recipe. `default` has a class of the page's own,
// `slots` fills both slots, and `multiple` has checkboxes and a size.
import { defineEmits, ref } from "@uxfront/unframework";

import ITreeViewBase from "../../../src/components/tree-view/headless/ITreeViewBase.uf.tsx";
import type { TreeViewItem } from "../../../src/components/tree-view/types.ts";

const FILES: Array<TreeViewItem> = [
	{
		id: "docs",
		label: "Documents",
		children: [
			{ id: "plan", label: "Plan.md" },
			{ id: "site", label: "Site", href: "#site" },
		],
	},
	{ id: "photos", label: "Photos", lazy: true },
];

export default function TreeViewBaseCase({
	scenario = "default",
}: {
	scenario?: "default" | "slots" | "multiple";
}) {
	const emit = defineEmits<{ load: [id: string] }>();
	const expanded = ref(["docs"]);
	const selected = ref(["plan"]);

	return (
		<div>
			{scenario === "default" ? (
				<ITreeViewBase
					class="mine"
					label="Files"
					items={FILES}
					v-model:expanded={expanded.value}
					v-model:selected={selected.value}
					onLoad={(id: string) => emit("load", id)}
				/>
			) : null}
			{scenario === "slots" ? (
				<ITreeViewBase
					label="Files"
					items={FILES}
					v-model:expanded={expanded.value}
					v-model:selected={selected.value}
				>
					{{
						icon: (scope) => <svg viewBox="0 0 24 24" data-icon={scope.open ? "open" : "closed"} />,
						item: (scope) => <b>{scope.item.label}</b>,
					}}
				</ITreeViewBase>
			) : null}
			{scenario === "multiple" ? (
				<ITreeViewBase
					label="Files"
					items={[{ id: "docs", label: "Documents", children: [{ id: "plan", label: "Plan.md" }] }]}
					selection="multiple"
					size="lg"
					v-model:expanded={expanded.value}
					v-model:selected={selected.value}
				/>
			) : null}
		</div>
	);
}
