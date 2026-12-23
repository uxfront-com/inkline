import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";
import { styles } from "./content";

const views = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board", disabled: true },
	{ value: "map", label: "Map" },
];

/**
 * A disabled item in the middle, which the arrow keys pass over, and a whole group that's disabled.
 * What's on still shows.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupDisabled() {
	const view = ref("list");
	const marks = ref<Array<string>>(["bold"]);
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _gap:lg">
			<IToggleGroup label="View" options={views} v-model:value={view.value} />
			<IToggleGroup
				label="Text style"
				multiple={true}
				disabled={true}
				options={styles}
				v-model:value={marks.value}
			/>
		</div>
	);
}
