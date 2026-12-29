import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import type { DateRange } from "../../calendar/types.ts";
import IField from "../../field/styled/IField.uf.tsx";
import IDatePicker from "../styled/IDatePicker.uf.tsx";

// Room below the field, so its calendar opens whole in a frame as tall as the example.
/**
 * A required date in a Field, with what its form sends. Send stops at an empty field or a wrong date and says
 * why, and Reset puts the first value back.
 *
 * @requires interactivity
 * @category Components/Forms/Date Picker
 */
export default function DatePickerForm() {
	const date = ref<string | DateRange>("");
	const sent = ref("");

	return (
		<form
			class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[24rem] _font-size:sm"
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				const data = new FormData(event.currentTarget as HTMLFormElement);
				sent.value = `delivery=${data.get("delivery") as string}`;
			}}
			onReset={() => {
				sent.value = "";
			}}
		>
			<IField
				id="delivery"
				label="Delivery date"
				hint="We'll text you an hour before."
				required={true}
			>
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="delivery"
							today="2026-12-21"
							min="2026-12-21"
							v-model:value={date.value}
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
