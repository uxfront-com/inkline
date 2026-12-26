import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import type { DateRange } from "../../calendar/types.ts";
import IDatePicker from "../../date-picker/styled/IDatePicker.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import ITimePicker from "../styled/ITimePicker.uf.tsx";

// Room below the last field, so its list opens whole in a docs frame, which is as tall as the example.
/**
 * A time beside a Date Picker, in a named group that says whose time zone it is, with what their form
 * sends.
 *
 * @requires interactivity
 * @category Components/Forms/Time Picker
 */
export default function TimePickerDate() {
	const date = ref<string | DateRange>("2026-12-31");
	const time = ref("21:30");
	const sent = ref("");

	return (
		<form
			class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:md _width:full _max-width:[28rem] _font-size:sm _padding-bottom:[18rem]"
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				const data = new FormData(event.currentTarget as HTMLFormElement);
				sent.value = `date=${data.get("date") as string}&time=${data.get("time") as string}`;
			}}
		>
			<fieldset
				class="_box-sizing:[border-box] _width:full _min-width:[0] _margin:0 _padding:[0] _border-width:[0]"
				aria-describedby="appointment-zone"
			>
				<legend class="_padding:[0] _font-weight:medium">Appointment</legend>
				<p id="appointment-zone" class="_margin:0 _margin-bottom:sm">
					Times are in Berlin.
				</p>
				<div class="_display:flex _flex-wrap:wrap _gap:md">
					<div class="_flex:[1_1_12rem] _min-width:[0]">
						<IField id="appointment-date" label="Date">
							{{
								default: (control) => (
									<IDatePicker
										id={control.id}
										ariaDescribedby={control.ariaDescribedby}
										ariaInvalid={control.ariaInvalid}
										required={control.required}
										disabled={control.disabled}
										size={control.size}
										name="date"
										today="2026-12-21"
										min="2026-12-21"
										v-model:value={date.value}
									/>
								),
							}}
						</IField>
					</div>
					<div class="_flex:[1_1_12rem] _min-width:[0]">
						<IField id="appointment-time" label="Time">
							{{
								default: (control) => (
									<ITimePicker
										id={control.id}
										ariaDescribedby={control.ariaDescribedby}
										ariaInvalid={control.ariaInvalid}
										required={control.required}
										disabled={control.disabled}
										size={control.size}
										name="time"
										v-model:value={time.value}
									/>
								),
							}}
						</IField>
					</div>
				</div>
			</fieldset>
			<IButton type="submit" color="primary" label="Send" />
			<p class="_margin:0 _overflow-wrap:anywhere" role="status">
				{sent.value}
			</p>
		</form>
	);
}
