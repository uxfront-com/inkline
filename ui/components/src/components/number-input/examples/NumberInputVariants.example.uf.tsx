import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import INumberInput from "../styled/INumberInput.uf.tsx";

/**
 * The three variants, then the two colors that stay the same in both themes. `variant` and `color` style the
 * field, as they do an Input's.
 *
 * @requires interactivity
 * @category Components/Forms/Number Input
 */
export default function NumberInputVariants() {
	const quantity = ref<number | null>(12);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem]">
			<IField id="variant-default" label="Quantity, default">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="default"
							min={1}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-soft" label="Quantity, soft">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="soft"
							min={1}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-ghost" label="Quantity, ghost">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="ghost"
							min={1}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
			<IField id="color-light" label="Quantity, light">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							color="light"
							min={1}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
			<IField id="color-dark" label="Quantity, dark">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							color="dark"
							min={1}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
