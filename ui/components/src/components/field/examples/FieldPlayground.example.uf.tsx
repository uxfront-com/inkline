import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import IField from "../styled/IField.uf.tsx";
import type { FieldControlProps } from "../types.ts";

/**
 * An email Input in a Field, labelled, with every other prop left to its default.
 *
 * @category Components/Forms/Field
 */
export default function FieldPlayground() {
	const email = ref("");
	return (
		<IField id="playground-email" label="Email address" class="_width:full _max-width:[24rem]">
			{{
				default: (control: FieldControlProps) => (
					<IInput
						id={control.id}
						ariaDescribedby={control.ariaDescribedby}
						ariaInvalid={control.ariaInvalid}
						required={control.required}
						disabled={control.disabled}
						size={control.size}
						name="email"
						type="email"
						autocomplete="email"
						v-model:value={email.value}
					/>
				),
			}}
		</IField>
	);
}
