import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

/**
 * A six-digit code in two groups of three, with a dash that's only drawn.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputGrouped() {
	return (
		<IField id="grouped-code" label="Security code" hint="The 6 digits we sent to your phone">
			{{
				default: (control) => (
					<IOtpInput
						id={control.id}
						ariaDescribedby={control.ariaDescribedby}
						ariaInvalid={control.ariaInvalid}
						required={control.required}
						disabled={control.disabled}
						name="code"
						groupSize={3}
					/>
				),
			}}
		</IField>
	);
}
