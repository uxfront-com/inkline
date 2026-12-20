import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

/**
 * Several countries, each one a Tag with a remove button. The panel stays open while people toggle
 * options, and `Backspace` on the closed field removes the last one.
 *
 * @category Components/Forms/Select
 */
export default function SelectMultiple() {
	const value = ref<Array<string>>(["fr", "es"]);

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[15rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="multiple-countries" label="Countries">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="multiple-countries"
								multiple={true}
								options={countries}
								placeholder="Choose countries"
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
