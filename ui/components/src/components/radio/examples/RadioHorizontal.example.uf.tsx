import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IRadioGroup from "../styled/IRadioGroup.uf.tsx";

// The group owns a ref for `value`, two-way bound via `v-model:value`, so a click moves the
// selection. Nothing is checked until someone answers.
/**
 * Two short options, side by side, with a hint for the whole group.
 *
 * @category Components/Forms/RadioGroup
 */
export default function RadioHorizontal() {
	const contact = ref<string | undefined>(undefined);
	return (
		<div class="_max-width:[24rem]">
			<IRadioGroup
				orientation="horizontal"
				name="orientation-contact"
				legend="Can we call you about your order?"
				hint="We only call if something's wrong with it"
				v-model:value={contact.value}
				options={[
					{ value: "yes", label: "Yes" },
					{ value: "no", label: "No" },
				]}
			/>
		</div>
	);
}
