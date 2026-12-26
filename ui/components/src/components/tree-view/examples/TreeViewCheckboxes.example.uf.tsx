import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";
import { files } from "./content";

/**
 * Several files checked. A branch with only some of its files checked is mixed, and a press on its box
 * checks the rest.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewCheckboxes() {
	const expanded = ref(["docs", "work"]);
	const selected = ref(["plan"]);

	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<ITreeView
				class="_width:[100%] _max-width:[20rem]"
				label="Files to share"
				items={files}
				selection="multiple"
				v-model:expanded={expanded.value}
				v-model:selected={selected.value}
			/>
		</div>
	);
}
