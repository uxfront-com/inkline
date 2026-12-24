import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./TreeViewRestyle.css";
import ITreeView from "../styled/ITreeView.uf.tsx";
import { files } from "./content";

/**
 * A tree restyled by one class that sets its tokens: taller and rounder rows, deeper levels, no guides
 * and the secondary color.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewRestyle() {
	const expanded = ref(["docs", "work"]);
	const selected = ref(["plan"]);

	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<ITreeView
				class="restyle-tree-view _width:[100%] _max-width:[20rem]"
				label="Files"
				items={files}
				v-model:expanded={expanded.value}
				v-model:selected={selected.value}
			/>
		</div>
	);
}
