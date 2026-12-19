import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SelectRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

/**
 * The tags restyled by a class that sets their tokens, round and in the primary color, and the
 * `tag` slot showing each value's code in capitals. The remove button stays.
 *
 * @category Components/Forms/Select
 */
export default function SelectRestyleTag() {
	const value = ref<Array<string>>(["fr", "es"]);

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[16rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-tag" label="Restyled tag">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-tag"
								class="restyle-tag"
								multiple={true}
								options={countries}
								nativeOnTouch={false}
								v-model:value={value.value}
							>
								{{
									tag: (scope) => <>{scope.option.value.toUpperCase()}</>,
								}}
							</ISelect>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
