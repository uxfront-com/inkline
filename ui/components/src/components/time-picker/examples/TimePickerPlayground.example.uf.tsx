import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ITimePicker from "../styled/ITimePicker.uf.tsx";

// Room below the last field, so its list opens whole in a docs frame, which is as tall as the example.
/**
 * A Time Picker for a pickup time, in a form that sends it as `pickup`, with every other prop left to its
 * default.
 *
 * @requires interactivity
 * @category Components/Forms/Time Picker
 */
export default function TimePickerPlayground() {
	const time = ref("");

	return (
		<form class="_width:full _max-width:[20rem] _padding-bottom:[18rem]">
			<IField id="playground" label="Pickup time">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="pickup"
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
		</form>
	);
}
