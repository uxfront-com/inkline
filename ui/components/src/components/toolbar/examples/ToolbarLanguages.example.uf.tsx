import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IToggleGroup from "../../toggle-group/styled/IToggleGroup.uf.tsx";
import IToolbar from "../styled/IToolbar.uf.tsx";
import IToolbarSeparator from "../styled/IToolbarSeparator.uf.tsx";

const german = [
	{ value: "bold", label: "Fett" },
	{ value: "italic", label: "Kursiv" },
];
const arabic = [
	{ value: "bold", label: "غامق" },
	{ value: "italic", label: "مائل" },
];

/**
 * German, whose words are long, and Arabic, right to left. With `dir="rtl"` the tools mirror, and the
 * left arrow moves to the next one.
 *
 * @category Components/Actions/Toolbar
 */
export default function ToolbarLanguages() {
	const germanMarks = ref<Array<string>>(["bold"]);
	const arabicMarks = ref<Array<string>>(["bold"]);

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:lg">
			<IToolbar label="Textformatierung" lang="de">
				<IButton variant="outline" label="Rückgängig" />
				<IButton variant="outline" label="Wiederherstellen" />
				<IToolbarSeparator />
				<IToggleGroup
					label="Schriftstil"
					multiple={true}
					options={german}
					v-model:value={germanMarks.value}
				/>
			</IToolbar>
			<IToolbar label="تنسيق النص" lang="ar" dir="rtl">
				<IButton variant="outline" label="تراجع" />
				<IButton variant="outline" label="إعادة" />
				<IToolbarSeparator />
				<IToggleGroup
					label="نمط النص"
					multiple={true}
					options={arabic}
					v-model:value={arabicMarks.value}
				/>
			</IToolbar>
		</div>
	);
}
