import { ref, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import IRadioGroup from "../styled/IRadioGroup.uf.tsx";

/**
 * An Other option, with a text field in the group's default slot that says what it is. Typing in
 * the field checks Other.
 *
 * @category Components/Forms/RadioGroup
 */
export default function RadioOther() {
	const source = ref<string | undefined>(undefined);
	const detail = ref("");

	// Saying what the other source is answers the question with Other.
	watch(
		() => detail.value,
		(value) => {
			if (value) source.value = "other";
		},
	);

	return (
		<div class="_max-width:[24rem]">
			<IRadioGroup
				name="other-source"
				legend="How did you hear about us?"
				v-model:value={source.value}
				options={[
					{ value: "friend", label: "From a friend" },
					{ value: "search", label: "From a search engine" },
					{ value: "other", label: "Other" },
				]}
			>
				<IInput
					name="other-source-detail"
					ariaLabel="Other, how you heard about us"
					v-model:value={detail.value}
				/>
			</IRadioGroup>
		</div>
	);
}
