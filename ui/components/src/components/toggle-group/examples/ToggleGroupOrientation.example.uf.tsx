import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";
import { styles, views } from "./content";

/**
 * A column with `orientation="vertical"`, with one on and with several. It's as wide as its longest
 * label, and the keys are the same as in a row.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupOrientation() {
	const view = ref("list");
	const marks = ref<Array<string>>(["bold"]);
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _gap:xl">
			<IToggleGroup
				label="View"
				orientation="vertical"
				options={views}
				v-model:value={view.value}
			/>
			<IToggleGroup
				label="Text style"
				orientation="vertical"
				multiple={true}
				options={styles}
				v-model:value={marks.value}
			/>
		</div>
	);
}
