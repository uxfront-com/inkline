import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import INumberInput from "../styled/INumberInput.uf.tsx";

/**
 * A break from 5 to 60 minutes, in steps of 5. The hint says so before people type, and a number that breaks a
 * rule stays as it is, with an error that says how to fix it.
 *
 * @requires interactivity
 * @category Components/Forms/Number Input
 */
export default function NumberInputLimits() {
	const minutes = ref<number | null>(15);

	return (
		<div class="_width:full _max-width:[20rem]">
			<IField id="limits" label="Break, in minutes" hint="From 5 to 60, in steps of 5.">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							min={5}
							max={60}
							step={5}
							v-model:value={minutes.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
