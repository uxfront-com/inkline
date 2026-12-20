import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SelectRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { destinations } from "./options";

/**
 * The separator restyled by a class that sets its tokens, in the primary color with more room
 * around it, and a rule of its own in the `separator` slot.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectRestyleSeparator() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[16rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-separator" label="Restyled separator">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-separator"
								class="restyle-separator"
								options={destinations}
								nativeOnTouch={false}
								v-model:value={value.value}
							>
								{{
									separator: () => <span class="restyle-rule" />,
								}}
							</ISelect>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
