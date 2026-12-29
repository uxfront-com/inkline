import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import INumberInput from "../styled/INumberInput.uf.tsx";

/**
 * A Number Input for an amount in halves, in a form that sends it as `amount`, with every other prop left to
 * its default.
 *
 * @requires interactivity
 * @category Components/Forms/Number Input
 */
export default function NumberInputPlayground() {
	const amount = ref<number | null>(null);

	return (
		<form class="_width:full _max-width:[20rem]">
			<IField id="playground" label="Amount">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="amount"
							step={0.5}
							locale="en-US"
							v-model:value={amount.value}
						/>
					),
				}}
			</IField>
		</form>
	);
}
