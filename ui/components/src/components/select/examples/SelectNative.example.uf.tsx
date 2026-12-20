import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

/**
 * A Country Select with `nativeOnTouch` left on: on a phone or a tablet, it opens the device's own
 * picker, with the same value, form and Field. With a mouse, it opens its panel.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectNative() {
	const country = ref("");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[15rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="native-country" label="Country">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="native-country"
								options={countries}
								placeholder="Choose a country"
								v-model:value={country.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
