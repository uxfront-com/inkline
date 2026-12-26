import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ITimePicker from "../styled/ITimePicker.uf.tsx";

// Room below the last field, so its list opens whole in a docs frame, which is as tall as the example.
/**
 * The same time in the five sizes, which it takes from its Field.
 *
 * @requires interactivity
 * @category Components/Forms/Time Picker
 */
export default function TimePickerSizes() {
	const time = ref("09:30");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[18rem]">
			<IField id="meeting-xs" label="Meeting time, xs" size="xs">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
			<IField id="meeting-sm" label="Meeting time, sm" size="sm">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
			<IField id="meeting-md" label="Meeting time, md" size="md">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
			<IField id="meeting-lg" label="Meeting time, lg" size="lg">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
			<IField id="meeting-xl" label="Meeting time, xl" size="xl">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
