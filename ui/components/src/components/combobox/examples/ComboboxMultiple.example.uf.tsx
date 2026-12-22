import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * Several values, each a tag under the text with a remove button. `Backspace` in empty text removes the
 * last one.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxMultiple() {
	const countries = ref<Array<string>>(["fr", "es"]);

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="multiple-countries" label="Countries">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="multiple-countries"
								multiple={true}
								options={nations}
								placeholder="Type a country"
								v-model:value={countries.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
