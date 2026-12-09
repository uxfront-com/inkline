import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IRadioGroup from "../styled/IRadioGroup.uf.tsx";

/**
 * A group named by its legend, and described by a hint that applies to every option.
 *
 * @category Components/Forms/RadioGroup
 */
export default function RadioHint() {
	const delivery = ref<string | undefined>(undefined);
	return (
		<div class="_max-width:[24rem]">
			<IRadioGroup
				name="hint-delivery"
				legend="How would you like it delivered?"
				hint="Orders placed before 2pm leave the same day"
				v-model:value={delivery.value}
				options={[
					{ value: "standard", label: "Standard, in 3 to 5 working days" },
					{ value: "express", label: "Express, the next working day" },
					{ value: "pickup", label: "Collect from a store" },
				]}
			/>
		</div>
	);
}
