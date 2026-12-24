import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

/**
 * The three variants, each with half a code in.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputVariants() {
	const base = ref("123");
	const soft = ref("123");
	const ghost = ref("123");
	return (
		<div class="_display:flex _flex-direction:column _gap:md _min-width:[0]">
			<IField id="variant-default" label="Default">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="variant-default"
							variant="default"
							v-model:value={base.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-soft" label="Soft">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="variant-soft"
							variant="soft"
							v-model:value={soft.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-ghost" label="Ghost">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="variant-ghost"
							variant="ghost"
							v-model:value={ghost.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
