import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import INumberInput from "../styled/INumberInput.uf.tsx";

/**
 * The same quantity in the five sizes, which it takes from its Field.
 *
 * @requires interactivity
 * @category Components/Forms/Number Input
 */
export default function NumberInputSizes() {
	const quantity = ref<number | null>(12);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem]">
			<IField id="quantity-xs" label="Quantity, xs" size="xs">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							min={1}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
			<IField id="quantity-sm" label="Quantity, sm" size="sm">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							min={1}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
			<IField id="quantity-md" label="Quantity, md" size="md">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							min={1}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
			<IField id="quantity-lg" label="Quantity, lg" size="lg">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							min={1}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
			<IField id="quantity-xl" label="Quantity, xl" size="xl">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							min={1}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
