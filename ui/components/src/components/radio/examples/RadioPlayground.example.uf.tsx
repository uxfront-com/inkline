import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IRadioGroup from "../styled/IRadioGroup.uf.tsx";

/**
 * A delivery group, with every other prop left to its default.
 *
 * @category Components/Forms/RadioGroup
 */
export default function RadioPlayground() {
	const delivery = ref<string | undefined>(undefined);
	return (
		<div class="_max-width:[24rem]">
			<IRadioGroup
				name="playground-delivery"
				legend="Delivery"
				v-model:value={delivery.value}
				options={[
					{ value: "standard", label: "Standard" },
					{ value: "express", label: "Express" },
					{ value: "next-day", label: "Next day" },
				]}
			/>
		</div>
	);
}
