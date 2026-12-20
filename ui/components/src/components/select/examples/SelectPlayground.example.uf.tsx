import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

// Room below the field, so its panel opens on its own side in a small frame too.
/**
 * A Country Select in a Field, with every prop but its options and placeholder left to its default.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectPlayground() {
	const country = ref("");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[15rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="playground-country" label="Country">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="playground-country"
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
