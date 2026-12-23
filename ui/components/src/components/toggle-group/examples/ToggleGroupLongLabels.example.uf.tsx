import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";

const options = [
	{ value: "mentions", label: "Nur Erwähnungen und direkte Antworten" },
	{ value: "all", label: "Alle Benachrichtigungen aus meinen gemeinsamen Projekten" },
	{ value: "none", label: "Keine" },
];

/**
 * Long German labels in a narrow column. The row wraps, and so does a label that's longer than it.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupLongLabels() {
	const notify = ref("mentions");
	return (
		<IToggleGroup
			label="Benachrichtigungen"
			lang="de"
			class="_max-width:[16rem]"
			options={options}
			v-model:value={notify.value}
		/>
	);
}
