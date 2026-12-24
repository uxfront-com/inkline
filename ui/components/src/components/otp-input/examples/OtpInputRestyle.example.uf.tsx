import "virtual:styleframe.css";
import "./OtpInputRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

/**
 * An OTP Input restyled by one class that sets its tokens: taller, rounder cells in the primary color.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputRestyle() {
	return (
		<IField id="roomy-code" label="Security code" hint="The 6 digits we sent to your phone">
			{{
				default: (control) => (
					<IOtpInput
						id={control.id}
						ariaDescribedby={control.ariaDescribedby}
						ariaInvalid={control.ariaInvalid}
						required={control.required}
						disabled={control.disabled}
						name="code"
						class="restyle-otp-input"
					/>
				),
			}}
		</IField>
	);
}
