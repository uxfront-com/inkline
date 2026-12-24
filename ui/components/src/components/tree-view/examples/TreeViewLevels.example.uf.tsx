import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";
import { files } from "./content";

/**
 * Three levels, with every branch open. A guide joins each item to the branch it's in.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewLevels() {
	const expanded = ref(["docs", "work"]);

	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<ITreeView
				class="_width:[100%] _max-width:[20rem]"
				label="Files"
				items={files}
				v-model:expanded={expanded.value}
			/>
		</div>
	);
}
