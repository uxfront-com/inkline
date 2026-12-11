import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckboxGroup from "../../checkbox/styled/ICheckboxGroup.uf.tsx";
import IField from "../styled/IField.uf.tsx";
import type { FieldControlProps } from "../types.ts";

/**
 * A Checkbox Group in a Field. Its legend names it, so the Field gives it no label, and the Field's
 * hint and error come after the group. HTML can't require one of a group of checkboxes, so the
 * hint says so.
 *
 * @title Checkbox Group
 * @category Components/Forms/Field
 */
export default function FieldCheckboxGroup() {
	const contact = ref<Array<string>>([]);
	return (
		<IField
			id="checkbox-group-contact"
			control="checkbox-group"
			hint="Pick at least one"
			error="Choose how we can contact you"
			class="_width:full _max-width:[24rem]"
		>
			{{
				default: (control: FieldControlProps) => (
					<ICheckboxGroup
						id={control.id}
						ariaDescribedby={control.ariaDescribedby}
						ariaInvalid={control.ariaInvalid}
						disabled={control.disabled}
						size={control.size}
						name="contact"
						legend="How can we contact you?"
						options={[
							{ value: "email", label: "Email" },
							{ value: "sms", label: "Text message" },
							{ value: "phone", label: "Phone call" },
						]}
						v-model:value={contact.value}
					/>
				),
			}}
		</IField>
	);
}
