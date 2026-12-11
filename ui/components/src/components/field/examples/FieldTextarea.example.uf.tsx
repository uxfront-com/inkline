import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITextarea from "../../textarea/styled/ITextarea.uf.tsx";
import IField from "../styled/IField.uf.tsx";
import type { FieldControlProps } from "../types.ts";

/**
 * A Textarea in a Field, with a hint. The Textarea adds its count to its description, after the
 * Field's hint.
 *
 * @title Textarea
 * @category Components/Forms/Field
 */
export default function FieldTextarea() {
	const bio = ref("");
	return (
		<IField
			id="textarea-bio"
			label="Bio"
			hint="A sentence or two about you, for your profile"
			class="_width:full _max-width:[24rem]"
		>
			{{
				default: (control: FieldControlProps) => (
					<ITextarea
						id={control.id}
						ariaDescribedby={control.ariaDescribedby}
						ariaInvalid={control.ariaInvalid}
						required={control.required}
						disabled={control.disabled}
						size={control.size}
						limit={200}
						v-model:value={bio.value}
					/>
				),
			}}
		</IField>
	);
}
