import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";
import { files } from "./content";

const names: Record<string, string> = {
	docs: "Documents",
	work: "Work",
	plan: "Plan.md",
	budget: "Budget.csv",
	cv: "CV.pdf",
	readme: "Readme",
};

/**
 * One file picked, with its name beside the tree. An arrow moves without picking, so `Space`, `Enter`
 * or a press does it.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewSelection() {
	const expanded = ref(["docs", "work"]);
	const selected = ref(["plan"]);

	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(12rem,100%),1fr))] _align-items:start _gap:lg _width:[100%] _max-width:[32rem] _margin-inline:[auto]">
			<ITreeView
				label="Files"
				items={files}
				v-model:expanded={expanded.value}
				v-model:selected={selected.value}
			/>
			<p class="_margin:[0] _font-size:sm _color:text">
				Picked: {names[selected.value[0] ?? ""] ?? "nothing"}
			</p>
		</div>
	);
}
