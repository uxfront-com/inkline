// A harness parent that owns everything a page can own of a Tree View: its items, what's open and
// what's picked, each from a prop. A `page:set` event on the document sets any of them again, as the
// app's own code would. It emits
// `expandedChange`, `selectedChange` and `load` as the tree reports them, and `rootEnd` from a
// listener of the page's own on the tree.
//
// `unbound` binds neither model, `kept` never lets a branch open, `heading` names the tree by a visible
// heading, and `slots` fills both slots. An `Outside` button comes after the tree.
import { defineEmits, onMounted, onUnmounted, ref, watch } from "@uxfront/unframework";

import ITreeView from "../../../src/components/tree-view/styled/ITreeView.uf.tsx";
import type {
	TreeViewItem,
	TreeViewLabels,
	TreeViewSelection,
} from "../../../src/components/tree-view/types.ts";

export interface TreeViewCaseProps {
	items: Array<TreeViewItem>;
	expanded?: Array<string>;
	selected?: Array<string>;
	selection?: TreeViewSelection;
	size?: "sm" | "md" | "lg";
	labels?: Partial<TreeViewLabels>;
	label?: string;
	mode?: "bound" | "unbound" | "kept" | "heading" | "slots";
}

export default function TreeViewCase({
	items,
	expanded = [],
	selected = [],
	selection = "single",
	size = "md",
	labels,
	label = "Files",
	mode = "bound",
}: TreeViewCaseProps) {
	const emit = defineEmits<{
		expandedChange: [ids: Array<string>];
		selectedChange: [ids: Array<string>];
		load: [id: string];
		rootEnd: [];
	}>();
	const shown = ref(items);
	const open = ref(expanded);
	const picked = ref(selected);
	// Whether the last change was the page's own, which isn't one the tree reported.
	let own = false;
	let controller: AbortController | undefined;
	onMounted(() => {
		controller = new AbortController();
		document.addEventListener(
			"page:set",
			(event) => {
				const next = (event as CustomEvent<Partial<TreeViewCaseProps>>).detail;
				if (next.items) {
					shown.value = next.items;
				}
				if (next.expanded) {
					own = true;
					open.value = next.expanded;
				}
			},
			{ signal: controller.signal },
		);
	});
	onUnmounted(() => controller?.abort());
	watch(
		() => open.value,
		(next) => {
			if (own) {
				own = false;
				return;
			}
			emit("expandedChange", next);
			if (mode === "kept") {
				own = true;
				open.value = [];
			}
		},
	);
	watch(
		() => picked.value,
		(next) => {
			emit("selectedChange", next);
		},
	);

	return (
		<div>
			{mode === "heading" ? <h2 id="files">Your files</h2> : null}
			{mode === "bound" || mode === "kept" ? (
				<ITreeView
					id="tree"
					class="mine"
					items={shown.value}
					label={label}
					selection={selection}
					size={size}
					labels={labels}
					v-model:expanded={open.value}
					v-model:selected={picked.value}
					onLoad={(id: string) => emit("load", id)}
					onAnimationend={() => emit("rootEnd")}
				/>
			) : null}
			{mode === "unbound" ? (
				<ITreeView items={shown.value} label={label} selection={selection} />
			) : null}
			{mode === "heading" ? <ITreeView items={shown.value} ariaLabelledby="files" /> : null}
			{mode === "slots" ? (
				<ITreeView
					items={shown.value}
					label={label}
					selection={selection}
					v-model:expanded={open.value}
					v-model:selected={picked.value}
				>
					{{
						icon: (scope) =>
							scope.item.children ? (
								<svg viewBox="0 0 24 24" data-icon={scope.open ? "open" : "closed"} />
							) : null,
						item: (scope) => <b data-level={scope.level}>{scope.item.label}</b>,
					}}
				</ITreeView>
			) : null}
			<button type="button">Outside</button>
		</div>
	);
}
