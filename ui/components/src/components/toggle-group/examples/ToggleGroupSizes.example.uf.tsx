import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";
import { views } from "./content";

/**
 * The three sizes. `size` sets the text, the space in each item and the gap between them.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupSizes() {
	const sm = ref("list");
	const md = ref("list");
	const lg = ref("list");
	return (
		<div class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:md">
			<IToggleGroup size="sm" label="View, sm" options={views} v-model:value={sm.value} />
			<IToggleGroup size="md" label="View, md" options={views} v-model:value={md.value} />
			<IToggleGroup size="lg" label="View, lg" options={views} v-model:value={lg.value} />
		</div>
	);
}
