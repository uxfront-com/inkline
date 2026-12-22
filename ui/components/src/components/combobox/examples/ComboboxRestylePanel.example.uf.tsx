import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./ComboboxRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * The panel restyled by a class that sets its tokens: rounder, with more room around its options and a
 * border in the primary color.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxRestylePanel() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-panel" label="Restyled panel">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-panel"
								class="restyle-panel"
								options={nations}
								placeholder="Type a country"
								v-model:value={value.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
