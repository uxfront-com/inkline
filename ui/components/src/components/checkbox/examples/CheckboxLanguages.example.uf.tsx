import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckbox from "../styled/ICheckbox.uf.tsx";

/**
 * Arabic checkboxes, right to left, where each box sits at the start of its line, on the right.
 *
 * @category Components/Forms/Checkbox
 */
export default function CheckboxLanguages() {
	const updates = ref(true);
	const terms = ref(false);
	return (
		<div
			dir="rtl"
			lang="ar"
			class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:xs"
		>
			<ICheckbox label="أرسل لي التحديثات عبر البريد الإلكتروني" v-model:checked={updates.value} />
			<ICheckbox label="أوافق على الشروط" v-model:checked={terms.value} />
		</div>
	);
}
