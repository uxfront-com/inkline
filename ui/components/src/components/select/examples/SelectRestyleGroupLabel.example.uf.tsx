import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SelectRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { destinations } from "./options";

/**
 * The group labels restyled by a class that sets their tokens, bolder and in the primary color,
 * and the `groupLabel` slot reading "Europe shipping".
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectRestyleGroupLabel() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[16rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-group-label" label="Restyled group-label">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-group-label"
								class="restyle-group-label"
								options={destinations}
								nativeOnTouch={false}
								v-model:value={value.value}
							>
								{{
									groupLabel: (scope) => <>{scope.label} shipping</>,
								}}
							</ISelect>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
