import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import IField from "../styled/IField.uf.tsx";
import type { FieldControlProps } from "../types.ts";

/**
 * An email Input in a Field, required, with a hint above it and an error after it. The Field gives
 * the Input its `id`, its description and its states through its default slot.
 *
 * @title Input
 * @category Components/Forms/Field
 */
export default function FieldInput() {
	const email = ref("");
	return (
		<IField
			id="input-email"
			label="Email address"
			hint="We'll only use it to send your receipt"
			error="Enter your email address"
			required={true}
			class="_width:full _max-width:[24rem]"
		>
			{{
				default: (control: FieldControlProps) => (
					<IInput
						id={control.id}
						ariaDescribedby={control.ariaDescribedby}
						ariaInvalid={control.ariaInvalid}
						required={control.required}
						disabled={control.disabled}
						size={control.size}
						type="email"
						autocomplete="email"
						v-model:value={email.value}
					/>
				),
			}}
		</IField>
	);
}
