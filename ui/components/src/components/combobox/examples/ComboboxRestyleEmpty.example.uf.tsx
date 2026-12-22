import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./ComboboxRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * The text shown when nothing matches, restyled by a class that sets its three tokens, with words of its
 * own through `emptyLabel`. Type something that isn't a country to see it.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxRestyleEmpty() {
	const value = ref("");

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-empty" label="Restyled empty text">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-empty"
								class="restyle-empty"
								options={nations}
								placeholder="Type a country"
								emptyLabel="No countries match"
								v-model:value={value.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
