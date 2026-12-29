import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import INumberInput from "../styled/INumberInput.uf.tsx";

/**
 * A number past the highest one people may enter, with its error, a disabled Number Input, and a read-only one,
 * which people can still focus and copy.
 *
 * @requires interactivity
 * @category Components/Forms/Number Input
 */
export default function NumberInputStates() {
	const seats = ref<number | null>(12);
	const guests = ref<number | null>(2);
	const tickets = ref<number | null>(1250);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem]">
			<IField id="state-invalid" label="Seats">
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
							max={8}
							v-model:value={seats.value}
						/>
					),
				}}
			</IField>
			<IField id="state-disabled" label="Guests" disabled={true}>
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={guests.value}
						/>
					),
				}}
			</IField>
			<IField id="state-readonly" label="Tickets left">
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							readonly={true}
							v-model:value={tickets.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
