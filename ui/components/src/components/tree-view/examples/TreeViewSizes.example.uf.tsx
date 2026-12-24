import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";
import { files } from "./content";

/**
 * The three sizes: `sm`, `md` and `lg`.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewSizes() {
	const small = ref(["docs"]);
	const medium = ref(["docs"]);
	const large = ref(["docs"]);

	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(10rem,100%),1fr))] _align-items:start _gap:lg _width:[100%] _max-width:[40rem] _margin-inline:[auto]">
			<ITreeView label="Files, small" items={files} size="sm" v-model:expanded={small.value} />
			<ITreeView label="Files, medium" items={files} size="md" v-model:expanded={medium.value} />
			<ITreeView label="Files, large" items={files} size="lg" v-model:expanded={large.value} />
		</div>
	);
}
