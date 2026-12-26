import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";
import { files } from "./content";

/**
 * A folder's files, with one branch open and one closed.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewPlayground() {
	const expanded = ref(["docs"]);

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
