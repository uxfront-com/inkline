import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./ComboboxRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * The tags restyled by a class that sets their tokens, round and in the primary color, with the `tag`
 * slot showing each value's code in capitals. The remove button stays.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxRestyleTag() {
	const value = ref<Array<string>>(["fr", "es"]);

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-tag" label="Restyled tag">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-tag"
								class="restyle-tag"
								multiple={true}
								options={nations}
								placeholder="Type a country"
								v-model:value={value.value}
							>
								{{
									tag: (scope) => <>{scope.option.value.toUpperCase()}</>,
								}}
							</ICombobox>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
