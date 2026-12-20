import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { destinations } from "./options";

/**
 * Destinations in two groups, Europe and Oceania, with a separator between them and a disabled
 * Australia, which the highlight skips. The native picker draws each group as an `<optgroup>`.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectGroups() {
	const destination = ref("");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[16rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="groups-destination" label="Destination">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="groups-destination"
								options={destinations}
								placeholder="Choose a destination"
								nativeOnTouch={false}
								v-model:value={destination.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
