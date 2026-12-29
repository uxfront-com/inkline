import { computed, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ITimePicker from "../styled/ITimePicker.uf.tsx";

// Room below the last field, so its list opens whole in a docs frame, which is as tall as the example.
/**
 * A night shift, in two Time Pickers in a named group. The page says which day it ends on, since a time
 * has no date.
 *
 * @requires interactivity
 * @category Components/Forms/Time Picker
 */
export default function TimePickerRange() {
	const start = ref("22:00");
	const end = ref("06:00");
	const note = computed(() => {
		if (!start.value || !end.value) return "";
		return end.value > start.value ? "Ends the same day" : "Ends the next day";
	});

	return (
		<fieldset
			class="_width:full _max-width:[28rem] _min-width:[0] _margin:0 _padding:[0] _border-width:[0] _font-size:sm _padding-bottom:[18rem]"
			aria-describedby="shift-note"
		>
			<legend class="_padding:[0] _margin-bottom:sm _font-weight:medium">Shift</legend>
			<div class="_display:flex _flex-wrap:wrap _gap:md">
				<div class="_flex:[1_1_12rem] _min-width:[0]">
					<IField id="shift-start" label="Start time">
						{{
							default: (control) => (
								<ITimePicker
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
									name="start"
									v-model:value={start.value}
								/>
							),
						}}
					</IField>
				</div>
				<div class="_flex:[1_1_12rem] _min-width:[0]">
					<IField id="shift-end" label="End time">
						{{
							default: (control) => (
								<ITimePicker
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
									name="end"
									v-model:value={end.value}
								/>
							),
						}}
					</IField>
				</div>
			</div>
			<p id="shift-note" class="_margin:0 _margin-top:sm">
				{note.value}
			</p>
		</fieldset>
	);
}
