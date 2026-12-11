import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckbox from "../../checkbox/styled/ICheckbox.uf.tsx";
import IField from "../styled/IField.uf.tsx";
import type { FieldControlProps } from "../types.ts";

/**
 * A required Checkbox in a Field. The Checkbox names itself, so the Field gives it no label, and
 * its hint and error line up with the Checkbox's label rather than its box.
 *
 * @title Checkbox
 * @category Components/Forms/Field
 */
export default function FieldCheckbox() {
	const terms = ref(false);
	return (
		<IField
			id="checkbox-terms"
			control="checkbox"
			hint="You can read them before you sign up"
			error="Agree to the terms to create an account"
			required={true}
			class="_width:full _max-width:[24rem]"
		>
			{{
				default: (control: FieldControlProps) => (
					<ICheckbox
						id={control.id}
						ariaDescribedby={control.ariaDescribedby}
						ariaInvalid={control.ariaInvalid}
						required={control.required}
						disabled={control.disabled}
						size={control.size}
						name="terms"
						label="I agree to the terms"
						v-model:checked={terms.value}
					/>
				),
			}}
		</IField>
	);
}
