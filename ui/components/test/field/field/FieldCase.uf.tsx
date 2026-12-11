// A harness parent that fills the Field's slot, passing the control the props it takes by name, as a
// `.uf.tsx` file must: a Checkbox Group takes no `required`. `scenario` picks what's in the Field:
//
// - `text`: an Input with a label, a hint and an error, required, at the default size.
// - `plain`: an Input with only a label, so the control gets no description and isn't invalid.
// - `textarea`: a Textarea with a hint and a limit, whose count comes after the hint.
// - `checkbox`, `switch`, `checkbox-group` and `radio-group`: that control with a hint and an
//   error, required, and a label where the control takes one.
// - `disabled`: each kind of control in a disabled Field.
// - `toggle`: an Input whose error comes and goes with a button, and whose hint is set later.
// - `sizes`: a Field at each of the five sizes.
// - `contract`: the Open Components contract's own example, and nothing around it.
import { ref } from "@uxfront/unframework";

import ICheckbox from "../../../src/components/checkbox/styled/ICheckbox.uf.tsx";
import ICheckboxGroup from "../../../src/components/checkbox/styled/ICheckboxGroup.uf.tsx";
import IField from "../../../src/components/field/styled/IField.uf.tsx";
import type { FieldControlProps } from "../../../src/components/field/types.ts";
import IInput from "../../../src/components/input/styled/IInput.uf.tsx";
import IRadioGroup from "../../../src/components/radio/styled/IRadioGroup.uf.tsx";
import ISwitch from "../../../src/components/switch/styled/ISwitch.uf.tsx";
import ITextarea from "../../../src/components/textarea/styled/ITextarea.uf.tsx";

export default function FieldCase({ scenario = "text" }: { scenario?: string }) {
	const value = ref("");
	const error = ref<string | undefined>(undefined);
	const hint = ref<string | undefined>(undefined);
	const options = [
		{ value: "email", label: "Email" },
		{ value: "sms", label: "Text message" },
	];
	const delivery = [
		{ value: "standard", label: "Standard" },
		{ value: "express", label: "Express" },
	];

	return (
		<>
			{scenario === "contract" ? (
				<IField
					id="email"
					label="Email address"
					hint="We'll only use it to send your receipt"
					error="Enter your email address"
					required={true}
				>
					{{
						default: (control: FieldControlProps) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								type="email"
								autocomplete="email"
							/>
						),
					}}
				</IField>
			) : scenario === "plain" ? (
				<IField id="name" label="Full name">
					{{
						default: (control: FieldControlProps) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
							/>
						),
					}}
				</IField>
			) : scenario === "textarea" ? (
				<IField id="bio" label="Bio" hint="A sentence or two about you">
					{{
						default: (control: FieldControlProps) => (
							<ITextarea
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								limit={200}
							/>
						),
					}}
				</IField>
			) : scenario === "checkbox" ? (
				<IField
					id="terms"
					control="checkbox"
					hint="You can read them first"
					error="Agree to the terms"
					required={true}
				>
					{{
						default: (control: FieldControlProps) => (
							<ICheckbox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								label="I agree to the terms"
							/>
						),
					}}
				</IField>
			) : scenario === "switch" ? (
				<IField
					id="alerts"
					control="switch"
					label="Price alerts"
					hint="We'll email you when the price drops"
					error="Couldn't turn on price alerts"
					required={true}
				>
					{{
						default: (control: FieldControlProps) => (
							<ISwitch
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
							/>
						),
					}}
				</IField>
			) : scenario === "checkbox-group" ? (
				<IField
					id="contact"
					control="checkbox-group"
					hint="Pick at least one"
					error="Choose how we can contact you"
					required={true}
				>
					{{
						default: (control: FieldControlProps) => (
							<ICheckboxGroup
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								disabled={control.disabled}
								size={control.size}
								name="contact"
								legend="How can we contact you?"
								options={options}
							/>
						),
					}}
				</IField>
			) : scenario === "radio-group" ? (
				<IField
					id="delivery"
					control="radio-group"
					hint="Express arrives the next working day"
					error="Choose a delivery option"
					required={true}
				>
					{{
						default: (control: FieldControlProps) => (
							<IRadioGroup
								id={control.id}
								hint={control.hint}
								error={control.error}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="delivery"
								legend="Delivery"
								options={delivery}
							/>
						),
					}}
				</IField>
			) : scenario === "disabled" ? (
				<div>
					<IField id="d-name" label="Full name" disabled={true}>
						{{
							default: (control: FieldControlProps) => (
								<IInput
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
								/>
							),
						}}
					</IField>
					<IField id="d-bio" label="Bio" disabled={true}>
						{{
							default: (control: FieldControlProps) => (
								<ITextarea
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
								/>
							),
						}}
					</IField>
					<IField id="d-terms" control="checkbox" disabled={true}>
						{{
							default: (control: FieldControlProps) => (
								<ICheckbox
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
									label="Terms"
								/>
							),
						}}
					</IField>
					<IField id="d-alerts" control="switch" label="Alerts" disabled={true}>
						{{
							default: (control: FieldControlProps) => (
								<ISwitch
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
								/>
							),
						}}
					</IField>
					<IField id="d-contact" control="checkbox-group" disabled={true}>
						{{
							default: (control: FieldControlProps) => (
								<ICheckboxGroup
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									disabled={control.disabled}
									size={control.size}
									name="d-contact"
									legend="Contact"
									options={options}
								/>
							),
						}}
					</IField>
					<IField id="d-delivery" control="radio-group" disabled={true}>
						{{
							default: (control: FieldControlProps) => (
								<IRadioGroup
									id={control.id}
									hint={control.hint}
									error={control.error}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
									name="d-delivery"
									legend="Delivery"
									options={delivery}
								/>
							),
						}}
					</IField>
				</div>
			) : scenario === "toggle" ? (
				<div>
					<IField id="toggle-email" label="Email address" hint={hint.value} error={error.value}>
						{{
							default: (control: FieldControlProps) => (
								<IInput
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
									type="email"
									v-model:value={value.value}
								/>
							),
						}}
					</IField>
					<button
						type="button"
						onClick={() => (error.value = error.value ? undefined : "Enter a full email address")}
					>
						Toggle the error
					</button>
					<button type="button" onClick={() => (hint.value = "We'll send a receipt")}>
						Add the hint
					</button>
				</div>
			) : scenario === "sizes" ? (
				<div>
					<IField id="size-xs" size="xs" label="Extra small">
						{{
							default: (control: FieldControlProps) => (
								<IInput
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
								/>
							),
						}}
					</IField>
					<IField id="size-md" label="Medium">
						{{
							default: (control: FieldControlProps) => (
								<IInput
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
								/>
							),
						}}
					</IField>
					<IField id="size-xl" size="xl" label="Extra large">
						{{
							default: (control: FieldControlProps) => (
								<IInput
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
								/>
							),
						}}
					</IField>
				</div>
			) : (
				<IField
					id="text-email"
					label="Email address"
					hint="We'll only use it to send your receipt"
					error="Enter your email address"
					required={true}
				>
					{{
						default: (control: FieldControlProps) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								type="email"
							/>
						),
					}}
				</IField>
			)}
		</>
	);
}
