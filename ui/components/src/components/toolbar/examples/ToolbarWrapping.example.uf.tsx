import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IToggleGroup from "../../toggle-group/styled/IToggleGroup.uf.tsx";
import IToolbar from "../styled/IToolbar.uf.tsx";
import IToolbarSeparator from "../styled/IToolbarSeparator.uf.tsx";
import { alignments, styles } from "./content";

const moreStyles = [...styles, { value: "underline", label: "Underline" }];

/**
 * More tools than fit in a box as narrow as a phone. They wrap onto more rows, so each one stays in
 * sight, and the left and right arrows go through all of them in order.
 *
 * @category Components/Actions/Toolbar
 */
export default function ToolbarWrapping() {
	const marks = ref<Array<string>>(["bold"]);
	const alignment = ref("left");

	return (
		<div class="_box-sizing:[border-box] _width:full _max-width:[18rem] _padding:sm _border-width:[1px] _border-style:dashed _border-color:gray-450 _border-radius:md">
			<IToolbar label="Text formatting">
				<IToggleGroup
					label="Text style"
					multiple={true}
					options={moreStyles}
					v-model:value={marks.value}
				/>
				<IToolbarSeparator />
				<IToggleGroup label="Alignment" options={alignments} v-model:value={alignment.value} />
				<IToolbarSeparator />
				<IButton variant="outline" label="Insert image" />
				<IButton variant="outline" label="Clear formatting" />
			</IToolbar>
		</div>
	);
}
