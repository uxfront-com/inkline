import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckboxGroup from "../styled/ICheckboxGroup.uf.tsx";

// Both options start checked, so the select-all box isn't mixed, which Astro can't show.
/**
 * An Arabic group, right to left, with a select-all box. Each box sits at the start of its line, on
 * the right, and the options sit in from the select-all box on that side.
 *
 * @title Languages
 * @category Components/Forms/Checkbox Group
 */
export default function CheckboxGroupLanguages() {
	const picked = ref(["news", "tips"]);
	return (
		<div dir="rtl" lang="ar" class="_max-width:[24rem]">
			<ICheckboxGroup
				name="emails"
				legend="ما الرسائل التي تريدها؟"
				selectAll="كل الرسائل"
				options={[
					{ value: "news", label: "أخبار المنتج" },
					{ value: "tips", label: "نصائح وإرشادات" },
				]}
				v-model:value={picked.value}
			/>
		</div>
	);
}
