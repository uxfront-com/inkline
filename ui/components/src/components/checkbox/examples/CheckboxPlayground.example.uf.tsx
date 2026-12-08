import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckbox from "../styled/ICheckbox.uf.tsx";

/**
 * A labelled checkbox, unchecked, with every other prop left to its default.
 *
 * @category Components/Forms/Checkbox
 */
export default function CheckboxPlayground() {
	const checked = ref(false);
	return (
		<div>
			<ICheckbox
				id="playground-terms"
				name="terms"
				label="I agree to the terms"
				v-model:checked={checked.value}
			/>
		</div>
	);
}
