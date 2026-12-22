import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { destinations } from "./options";

/**
 * Destinations in two groups, Europe and Oceania, with a separator between them and a disabled
 * Australia, which the highlight skips. A group and the separator hide when nothing in them matches.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxGroups() {
	const destination = ref("");

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="groups-destination" label="Destination">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="groups-destination"
								options={destinations}
								placeholder="Type a country"
								v-model:value={destination.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
