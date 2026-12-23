import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";
import { styles } from "./content";

/**
 * Any number of items on, or none, with `multiple`. The value is an array, and each item is a button
 * with a tab stop of its own.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupMultiple() {
	const marks = ref<Array<string>>(["bold"]);
	return (
		<IToggleGroup label="Text style" multiple={true} options={styles} v-model:value={marks.value} />
	);
}
