import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SelectRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

/**
 * The panel restyled by a class that sets its tokens: rounder, with more room around its options
 * and a border in the primary color.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectRestylePanel() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[16rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-panel" label="Restyled panel">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-panel"
								class="restyle-panel"
								options={countries}
								nativeOnTouch={false}
								v-model:value={value.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
