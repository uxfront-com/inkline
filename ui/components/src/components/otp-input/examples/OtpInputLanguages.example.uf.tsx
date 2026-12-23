import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

/**
 * A long German label that wraps, and a code on an Arabic page, which still runs left to right.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputLanguages() {
	return (
		<div class="_display:flex _flex-wrap:wrap _gap:lg _min-width:[0]">
			<div lang="de" class="_width:full _max-width:[17.5rem]">
				<IField
					id="code-de"
					label="Sicherheitscode zur Bestätigung Ihrer Mobilfunknummer"
					hint="Die 6 Ziffern aus unserer Textnachricht"
				>
					{{
						default: (control) => (
							<IOtpInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								name="code-de"
								size="sm"
							/>
						),
					}}
				</IField>
			</div>
			<div dir="rtl" lang="ar" class="_width:full _max-width:[17.5rem]">
				<IField id="code-ar" label="رمز الأمان" hint="الأرقام الستة التي أرسلناها إلى هاتفك">
					{{
						default: (control) => (
							<IOtpInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								name="code-ar"
								size="sm"
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
