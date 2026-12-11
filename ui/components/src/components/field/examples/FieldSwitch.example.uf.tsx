import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISwitch from "../../switch/styled/ISwitch.uf.tsx";
import IField from "../styled/IField.uf.tsx";
import type { FieldControlProps } from "../types.ts";

/**
 * A Switch in a Field. The Field's label sits before the Switch on the same row, and its hint
 * under both.
 *
 * @title Switch
 * @category Components/Forms/Field
 */
export default function FieldSwitch() {
	const alerts = ref(false);
	return (
		<IField
			id="switch-alerts"
			control="switch"
			label="Price alerts"
			hint="We'll email you when the price drops"
			class="_width:full _max-width:[24rem]"
		>
			{{
				default: (control: FieldControlProps) => (
					<ISwitch
						id={control.id}
						ariaDescribedby={control.ariaDescribedby}
						ariaInvalid={control.ariaInvalid}
						required={control.required}
						disabled={control.disabled}
						size={control.size}
						v-model:checked={alerts.value}
					/>
				),
			}}
		</IField>
	);
}
