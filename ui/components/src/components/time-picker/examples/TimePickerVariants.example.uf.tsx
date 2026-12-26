import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ITimePicker from "../styled/ITimePicker.uf.tsx";

// Room below the last field, so its list opens whole in a docs frame, which is as tall as the example.
/**
 * The three variants, then the two colors that stay the same in both themes. `variant` and `color` style
 * the field, as they do an Input's, and the list keeps the theme's own colors.
 *
 * @requires interactivity
 * @category Components/Forms/Time Picker
 */
export default function TimePickerVariants() {
	const time = ref("09:30");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[18rem]">
			<IField id="variant-default" label="Meeting time, default">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="default"
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-soft" label="Meeting time, soft">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="soft"
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-ghost" label="Meeting time, ghost">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="ghost"
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
			<IField id="color-light" label="Meeting time, light">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							color="light"
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
			<IField id="color-dark" label="Meeting time, dark">
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							color="dark"
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
