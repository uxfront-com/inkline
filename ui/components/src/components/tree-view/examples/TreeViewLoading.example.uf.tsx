import { onUnmounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";
import type { TreeViewItem } from "../types.ts";

/** How long each branch takes to load, in milliseconds. */
const LOAD_TIME = 1200;
/** What each branch holds, which a real app would ask its server for. */
const contents: Record<string, Array<TreeViewItem>> = {
	photos: [
		{ id: "cat", label: "Cat.jpg" },
		{ id: "dog", label: "Dog.jpg" },
	],
	videos: [],
	shared: [{ id: "notes", label: "Notes.md" }],
};

/**
 * Branches that load as they open. Photos gets its items, Videos has none, and Shared with me fails,
 * then loads on the next try.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewLoading() {
	const folders = ref<Array<TreeViewItem>>([
		{ id: "photos", label: "Photos", lazy: true },
		{ id: "videos", label: "Videos", lazy: true },
		{ id: "shared", label: "Shared with me", lazy: true },
	]);
	let failed = false;
	let timers: Array<ReturnType<typeof setTimeout>> = [];

	function change(id: string, next: Partial<TreeViewItem>) {
		folders.value = folders.value.map((folder) =>
			folder.id === id ? { ...folder, ...next } : folder,
		);
	}
	function load(id: string) {
		change(id, { failed: false });
		timers.push(
			setTimeout(() => {
				if (id === "shared" && !failed) {
					failed = true;
					change(id, { failed: true });
					return;
				}
				change(id, { children: contents[id] });
			}, LOAD_TIME),
		);
	}
	onUnmounted(() => {
		for (const timer of timers) clearTimeout(timer);
		timers = [];
	});

	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<div class="_width:[100%] _max-width:[20rem] _min-height:[14rem]">
				<ITreeView label="Drive" items={folders.value} onLoad={load} />
			</div>
		</div>
	);
}
