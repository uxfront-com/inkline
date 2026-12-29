import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import type { DateRange, UnavailableDates } from "../../calendar/types.ts";
import IField from "../../field/styled/IField.uf.tsx";
import IDatePicker from "../styled/IDatePicker.uf.tsx";

const closed: Array<UnavailableDates> = [
	{ weekdays: [7], reason: "No deliveries on Sundays" },
	{ start: "2026-12-25", end: "2026-12-26", reason: "Closed for the holidays" },
];

// Room below the field, so its calendar opens whole in a frame as tall as the example.
/**
 * A first and a last date, and closed days with their reasons. A date outside them can still be typed, and
 * the line under the field says why it can't be used.
 *
 * @requires interactivity
 * @category Components/Forms/Date Picker
 */
export default function DatePickerLimits() {
	const date = ref<string | DateRange>("");

	return (
		<div class="_width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<IField id="limits" label="Delivery date" hint="We deliver from December 22 to January 15.">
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
							min="2026-12-22"
							max="2027-01-15"
							unavailable={closed}
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
