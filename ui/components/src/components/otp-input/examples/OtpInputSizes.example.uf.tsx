import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

/**
 * The three sizes, from `sm` to `lg`.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputSizes() {
	const sm = ref("123");
	const md = ref("123");
	const lg = ref("123");
	return (
		<div class="_display:flex _flex-direction:column _gap:md _min-width:[0]">
			<IField id="size-sm" label="Small">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="size-sm"
							size="sm"
							v-model:value={sm.value}
						/>
					),
				}}
			</IField>
			<IField id="size-md" label="Medium">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="size-md"
							size="md"
							v-model:value={md.value}
						/>
					),
				}}
			</IField>
			<IField id="size-lg" label="Large">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="size-lg"
							size="lg"
							v-model:value={lg.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
