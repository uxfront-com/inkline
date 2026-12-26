import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ITimePicker from "../styled/ITimePicker.uf.tsx";
import { german, persian } from "./labels";

// Room below the last field, so its list opens whole in a docs frame, which is as tall as the example.
/**
 * One time in American English, in German and in Persian. `locale` sets the clock, the words for AM and PM
 * and the digits, and `labels` the Time Picker's words. The page's `dir` mirrors it.
 *
 * @requires interactivity
 * @category Components/Forms/Time Picker
 */
export default function TimePickerLanguages() {
	const time = ref("21:30");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[18rem]">
			<div lang="en-US" dir="ltr">
				<IField id="time-us" label="Meeting time">
					{{
						default: (control) => (
							<ITimePicker
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								locale="en-US"
								v-model:value={time.value}
							/>
						),
					}}
				</IField>
			</div>
			<div lang="de-DE" dir="ltr">
				<IField id="time-de" label="Uhrzeit">
					{{
						default: (control) => (
							<ITimePicker
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								locale="de-DE"
								labels={german}
								v-model:value={time.value}
							/>
						),
					}}
				</IField>
			</div>
			<div lang="fa-IR" dir="rtl">
				<IField id="time-fa" label="ساعت جلسه">
					{{
						default: (control) => (
							<ITimePicker
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								locale="fa-IR"
								labels={persian}
								v-model:value={time.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
