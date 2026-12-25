import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import INumberInput from "../styled/INumberInput.uf.tsx";

/**
 * A price, a weight and a discount, each with its unit beside the number and in its label, since the one beside it
 * is hidden from assistive technologies. Nobody steps to a price, so its buttons are off.
 *
 * @requires interactivity
 * @category Components/Forms/Number Input
 */
export default function NumberInputUnits() {
	const price = ref<number | null>(1234.5);
	const weight = ref<number | null>(2.5);
	const discount = ref<number | null>(25);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem]">
			<IField id="price" label="Price, in US dollars">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							min={0}
							step={0.01}
							decimals={2}
							steppers={false}
							v-model:value={price.value}
						>
							{{ leading: () => <span>$</span> }}
						</INumberInput>
					),
				}}
			</IField>
			<IField id="weight" label="Weight, in kilograms">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							min={0}
							step={0.1}
							v-model:value={weight.value}
						>
							{{ trailing: () => <span>kg</span> }}
						</INumberInput>
					),
				}}
			</IField>
			<IField id="discount" label="Discount, in percent">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							min={0}
							max={100}
							largeStep={25}
							v-model:value={discount.value}
						>
							{{ trailing: () => <span>%</span> }}
						</INumberInput>
					),
				}}
			</IField>
		</div>
	);
}
