import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./ComboboxRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { destinations } from "./options";

/**
 * The separator restyled by a class that sets its tokens, with more room around it, and a rule of its own
 * in the `separator` slot, in the primary color.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxRestyleSeparator() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-separator" label="Restyled separator">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-separator"
								class="restyle-separator"
								options={destinations}
								placeholder="Type a country"
								v-model:value={value.value}
							>
								{{
									separator: () => <span class="restyle-rule" />,
								}}
							</ICombobox>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
