import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

/**
 * A six-digit code in a Field, empty, with every other prop left to its default.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputPlayground() {
	const code = ref("");
	return (
		<IField id="playground-code" label="Security code" hint="The 6 digits we sent to your phone">
			{{
				default: (control) => (
					<IOtpInput
						id={control.id}
						ariaDescribedby={control.ariaDescribedby}
						ariaInvalid={control.ariaInvalid}
						required={control.required}
						disabled={control.disabled}
						name="code"
						v-model:value={code.value}
					/>
				),
			}}
		</IField>
	);
}
