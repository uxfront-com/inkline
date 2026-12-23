import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";
import { views } from "./content";

/**
 * A view with one on at a time, and every prop but `options`, `label` and `value` left to its default.
 * It's one tab stop, and the arrow keys move and pick.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupPlayground() {
	const view = ref("list");
	return <IToggleGroup label="View" options={views} v-model:value={view.value} />;
}
