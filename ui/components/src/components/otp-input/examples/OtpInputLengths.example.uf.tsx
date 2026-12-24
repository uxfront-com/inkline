import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

/**
 * Codes of four, six and eight digits, all empty.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputLengths() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _min-width:[0]">
			<IField id="door-code" label="Door code" hint="The 4 digits on your booking">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="door-code"
							length={4}
							autocomplete="off"
						/>
					),
				}}
			</IField>
			<IField id="phone-code" label="Security code" hint="The 6 digits we sent to your phone">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="phone-code"
						/>
					),
				}}
			</IField>
			<IField id="backup-code" label="Backup code" hint="8 digits, from the list you printed">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="backup-code"
							length={8}
							autocomplete="off"
						/>
					),
				}}
			</IField>
		</div>
	);
}
