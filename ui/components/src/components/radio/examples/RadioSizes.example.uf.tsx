import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IRadioGroup from "../styled/IRadioGroup.uf.tsx";

// Each group owns a ref for `value`, two-way bound via `v-model:value`, so a click actually
// moves the selection. Distinct `name`s keep the groups mutually independent.
/**
 * The same group at each of the five sizes, from `xs` to `xl`, each legend naming its size.
 *
 * @category Components/Forms/RadioGroup
 */
export default function RadioSizes() {
	const xs = ref<string | undefined>("standard");
	const sm = ref<string | undefined>("standard");
	const md = ref<string | undefined>("standard");
	const lg = ref<string | undefined>("standard");
	const xl = ref<string | undefined>("standard");
	const options = [
		{ value: "standard", label: "Standard" },
		{ value: "express", label: "Express" },
	];
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _gap:md">
			<IRadioGroup
				size="xs"
				name="sizes-delivery-xs"
				legend="Delivery (xs)"
				v-model:value={xs.value}
				options={options}
			/>
			<IRadioGroup
				size="sm"
				name="sizes-delivery-sm"
				legend="Delivery (sm)"
				v-model:value={sm.value}
				options={options}
			/>
			<IRadioGroup
				size="md"
				name="sizes-delivery-md"
				legend="Delivery (md)"
				v-model:value={md.value}
				options={options}
			/>
			<IRadioGroup
				size="lg"
				name="sizes-delivery-lg"
				legend="Delivery (lg)"
				v-model:value={lg.value}
				options={options}
			/>
			<IRadioGroup
				size="xl"
				name="sizes-delivery-xl"
				legend="Delivery (xl)"
				v-model:value={xl.value}
				options={options}
			/>
		</div>
	);
}
