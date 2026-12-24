import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

/**
 * A code of eight letters and digits, in two groups of four.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputLetters() {
	return (
		<IField
			id="recovery-code"
			label="Recovery code"
			hint="8 letters and digits, from the list you saved"
		>
			{{
				default: (control) => (
					<IOtpInput
						id={control.id}
						ariaDescribedby={control.ariaDescribedby}
						ariaInvalid={control.ariaInvalid}
						required={control.required}
						disabled={control.disabled}
						name="code"
						length={8}
						characters="letters-and-digits"
						groupSize={4}
						autocomplete="off"
					/>
				),
			}}
		</IField>
	);
}
