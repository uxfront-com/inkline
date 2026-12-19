import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SelectRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

/**
 * The options restyled by a class that sets their tokens, rounder with a tint of the primary
 * color, and the `option` slot adding " (yours)" after the picked one. The check mark stays.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectRestyleOption() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[16rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-option" label="Restyled option">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-option"
								class="restyle-option"
								options={countries}
								nativeOnTouch={false}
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
							</ISelect>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
