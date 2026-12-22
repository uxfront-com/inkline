import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

// Room below the field, so its panel opens on its own side in a small frame too.
/**
 * A Country Combobox in a Field, with every prop but its options and placeholder left to its default.
 * Type to search the list, or open it with the toggle or the arrow keys.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxPlayground() {
	const country = ref("");

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="playground-country" label="Country">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="playground-country"
								options={nations}
								placeholder="Type a country"
								v-model:value={country.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
