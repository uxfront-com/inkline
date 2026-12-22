import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * `allowCustomValue` keeps text that isn't in the list, and submits it as typed. An option submits its
 * value.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxCustomValue() {
	const destination = ref("");

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField
					id="custom-destination"
					label="Destination"
					hint="Type one that isn't in the list, and it's kept."
				>
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="custom-destination"
								options={nations}
								allowCustomValue={true}
								placeholder="Type a country or a city"
								v-model:value={destination.value}
							/>
						),
					}}
				</IField>
				<p class="_margin-top:sm _margin-bottom:0 _font-size:sm" role="status">
					{destination.value ? `Submits: ${destination.value}` : ""}
				</p>
			</div>
		</div>
	);
}
