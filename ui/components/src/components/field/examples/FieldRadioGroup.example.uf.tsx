import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IRadioGroup from "../../radio/styled/IRadioGroup.uf.tsx";
import IField from "../styled/IField.uf.tsx";
import type { FieldControlProps } from "../types.ts";

/**
 * A required Radio Group in a Field. The group renders its own legend, hint and error, so the Field
 * hands it its `hint` and `error`, and makes each radio required.
 *
 * @title Radio Group
 * @category Components/Forms/Field
 */
export default function FieldRadioGroup() {
	const delivery = ref<string | undefined>(undefined);
	return (
		<IField
			id="radio-group-delivery"
			control="radio-group"
			hint="Express arrives the next working day"
			error="Choose a delivery option"
			required={true}
			class="_width:full _max-width:[24rem]"
		>
			{{
				default: (control: FieldControlProps) => (
					<IRadioGroup
						id={control.id}
						hint={control.hint}
						error={control.error}
						required={control.required}
						disabled={control.disabled}
						size={control.size}
						name="radio-group-delivery"
						legend="Delivery"
						options={[
							{ value: "standard", label: "Standard" },
							{ value: "express", label: "Express" },
						]}
						v-model:value={delivery.value}
					/>
				),
			}}
		</IField>
	);
}
