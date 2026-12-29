import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import type { DateRange } from "../../calendar/types.ts";
import IField from "../../field/styled/IField.uf.tsx";
import IDatePicker from "../styled/IDatePicker.uf.tsx";

// Room below the last field, so its calendar opens whole in a frame as tall as the example.
/**
 * A date past the last one people may pick, with its message, a disabled Date Picker, and a read-only one,
 * which people can still focus and copy.
 *
 * @requires interactivity
 * @category Components/Forms/Date Picker
 */
export default function DatePickerStates() {
	const invalid = ref<string | DateRange>("2027-01-15");
	const disabled = ref<string | DateRange>("2027-01-15");
	const ordered = ref<string | DateRange>("2026-12-21");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<IField id="state-invalid" label="Delivery date">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							today="2026-12-21"
							max="2026-12-31"
							v-model:value={invalid.value}
						/>
					),
				}}
			</IField>
			<IField id="state-disabled" label="Return date" disabled={true}>
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							today="2026-12-21"
							v-model:value={disabled.value}
						/>
					),
				}}
			</IField>
			<IField id="state-readonly" label="Order date">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							readonly={true}
							today="2026-12-21"
							v-model:value={ordered.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
