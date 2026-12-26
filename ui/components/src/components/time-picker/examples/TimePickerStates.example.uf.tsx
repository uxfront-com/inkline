import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ITimePicker from "../styled/ITimePicker.uf.tsx";

// Room below the last field, so its list opens whole in a docs frame, which is as tall as the example.
/**
 * A time past the last one people may pick, with its message, a disabled Time Picker, and a read-only one,
 * which people can still focus and copy.
 *
 * @requires interactivity
 * @category Components/Forms/Time Picker
 */
export default function TimePickerStates() {
	const pickup = ref("18:30");
	const returned = ref("16:00");
	const opening = ref("09:00");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[18rem]">
			<IField id="state-invalid" label="Pickup time">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							min="09:00"
							max="17:00"
							v-model:value={pickup.value}
						/>
					),
				}}
			</IField>
			<IField id="state-disabled" label="Return time" disabled={true}>
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={returned.value}
						/>
					),
				}}
			</IField>
			<IField id="state-readonly" label="Opening time">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							readonly={true}
							v-model:value={opening.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
