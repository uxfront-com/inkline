import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./ComboboxRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { destinations } from "./options";

/**
 * The group labels restyled by a class that sets their tokens, bold and in the primary color, with the
 * `groupLabel` slot adding a word to each.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxRestyleGroupLabel() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-group-label" label="Restyled group label">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-group-label"
								class="restyle-group-label"
								options={destinations}
								placeholder="Type a country"
								v-model:value={value.value}
							>
								{{
									groupLabel: (scope) => <>{scope.label} shipping</>,
								}}
							</ICombobox>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
