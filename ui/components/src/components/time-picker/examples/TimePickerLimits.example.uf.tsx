import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ITimePicker from "../styled/ITimePicker.uf.tsx";
import type { UnavailableTimes } from "../types.ts";

const taken: Array<UnavailableTimes> = [
	{ start: "10:00", end: "11:00", reason: "Fully booked" },
	{ start: "12:00", end: "13:00", reason: "Closed for lunch" },
];

// Room below the last field, so its list opens whole in a docs frame, which is as tall as the example.
/**
 * Opening hours, and taken times with their reasons. They stay in the list, and typing one says why it
 * can't be used.
 *
 * @requires interactivity
 * @category Components/Forms/Time Picker
 */
export default function TimePickerLimits() {
	const time = ref("");

	return (
		<div class="_width:full _max-width:[20rem] _padding-bottom:[18rem]">
			<IField id="limits" label="Pickup time" hint="We're open from 9 AM to 5 PM.">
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
							unavailable={taken}
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
