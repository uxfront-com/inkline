import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

/**
 * The three colors. `light` and `dark` keep their look in either theme, and `neutral` follows it.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputColors() {
	const light = ref("123");
	const dark = ref("123");
	const neutral = ref("123");
	return (
		<div class="_display:flex _flex-direction:column _gap:md _min-width:[0]">
			<IField id="color-light" label="Light">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="color-light"
							color="light"
							v-model:value={light.value}
						/>
					),
				}}
			</IField>
			<IField id="color-dark" label="Dark">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="color-dark"
							color="dark"
							v-model:value={dark.value}
						/>
					),
				}}
			</IField>
			<IField id="color-neutral" label="Neutral">
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="color-neutral"
							color="neutral"
							v-model:value={neutral.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
