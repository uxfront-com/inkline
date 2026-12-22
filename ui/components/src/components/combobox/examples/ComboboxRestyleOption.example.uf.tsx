import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./ComboboxRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * The options restyled by a class that sets their tokens, rounder and tinted in the primary color, with
 * the `option` slot marking the picked one. The check mark stays.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxRestyleOption() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-option" label="Restyled option">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-option"
								class="restyle-option"
								options={nations}
								placeholder="Type a country"
								v-model:value={value.value}
							>
								{{
									option: (scope) => (
										<>
											{scope.option.label}
											{scope.selected ? " (yours)" : ""}
										</>
									),
								}}
							</ICombobox>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
