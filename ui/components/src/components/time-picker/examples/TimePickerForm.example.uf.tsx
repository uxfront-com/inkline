import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import ITimePicker from "../styled/ITimePicker.uf.tsx";

// Room below the last field, so its list opens whole in a docs frame, which is as tall as the example.
/**
 * A required time in a Field, with what its form sends. Send stops at an empty field or a wrong time and
 * says why, and Reset puts the first value back.
 *
 * @requires interactivity
 * @category Components/Forms/Time Picker
 */
export default function TimePickerForm() {
	const time = ref("");
	const sent = ref("");

	return (
		<form
			class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _font-size:sm _padding-bottom:[18rem]"
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				const data = new FormData(event.currentTarget as HTMLFormElement);
				sent.value = `meeting=${data.get("meeting") as string}`;
			}}
			onReset={() => {
				sent.value = "";
			}}
		>
			<IField id="meeting" label="Meeting time" hint="We'll call you at that time." required={true}>
				{{
					default: (control) => (
						<ITimePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="meeting"
							v-model:value={time.value}
						/>
					),
				}}
			</IField>
			<div class="_display:flex _gap:xs">
				<IButton type="submit" color="primary" label="Send" />
				<IButton type="reset" variant="outline" label="Reset" />
			</div>
			<p class="_margin:0" role="status">
				{sent.value}
			</p>
		</form>
	);
}
