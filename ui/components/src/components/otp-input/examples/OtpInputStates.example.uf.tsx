import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

/**
 * An invalid code with its message, a read-only one while it's checked, and a disabled one.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputStates() {
	const wrong = ref("123465");
	const checked = ref("123456");
	return (
		<div class="_display:flex _flex-direction:column _gap:md _min-width:[0]">
			<IField
				id="wrong-code"
				label="Security code"
				hint="The 6 digits we sent to your phone"
				error="That code isn't right. Check the message and try again."
			>
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="wrong-code"
							v-model:value={wrong.value}
						/>
					),
				}}
			</IField>
			<IField id="checked-code" label="Code we're checking">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="checked-code"
							readonly={true}
							v-model:value={checked.value}
						/>
					),
				}}
			</IField>
			<IField
				id="later-code"
				label="Code from your new phone"
				hint="Add the phone first"
				disabled={true}
			>
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="later-code"
						/>
					),
				}}
			</IField>
		</div>
	);
}
