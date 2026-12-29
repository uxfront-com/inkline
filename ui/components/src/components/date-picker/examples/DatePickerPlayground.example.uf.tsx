import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import type { DateRange } from "../../calendar/types.ts";
import IField from "../../field/styled/IField.uf.tsx";
import IDatePicker from "../styled/IDatePicker.uf.tsx";

// `value` is bound, since an example has to look the same whenever it's built.
// Room below the field, so its calendar opens whole in a frame as tall as the example.
/**
 * A Date Picker for a delivery date, in a form that sends it as `delivery`, with every other prop left to
 * its default. The browser marks its own today.
 *
 * @requires interactivity
 * @category Components/Forms/Date Picker
 */
export default function DatePickerPlayground() {
	const date = ref<string | DateRange>("");

	return (
		<form class="_width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<IField id="playground" label="Delivery date">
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
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
		</form>
	);
}
