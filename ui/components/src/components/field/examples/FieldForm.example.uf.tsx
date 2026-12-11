import { nextTick, ref, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IField from "../styled/IField.uf.tsx";
import type { FieldControlProps } from "../types.ts";

/** What an email address looks like: something, an `@`, then a domain with a dot. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns an error message for the name, or an empty string when it looks right. */
const checkName = (value: string): string => (value.trim() ? "" : "Enter your full name");

/** Returns an error message for the email address, or an empty string when it looks right. */
const checkEmail = (value: string): string => {
	if (!value) return "Enter your email address";
	if (!EMAIL.test(value)) {
		return "Enter an email address in the correct format, like name@example.com";
	}
	return "";
};

/**
 * A sign-up form with `novalidate`, whose Fields are checked when people leave them or submit,
 * never while they first type. A failed submit says what happened in a status and moves focus to
 * the first invalid control, once its error is in the page. Once an error shows, it clears as soon
 * as people fix it.
 *
 * @title Form
 * @category Components/Forms/Field
 */
export default function FieldForm() {
	const name = ref("");
	const email = ref("");
	const company = ref("");
	const nameError = ref("");
	const emailError = ref("");
	const status = ref("");

	// Once an error shows, check again as people type, so it clears as soon as it's fixed.
	watch(
		() => name.value,
		(value) => {
			if (nameError.value) nameError.value = checkName(value);
		},
	);
	watch(
		() => email.value,
		(value) => {
			if (emailError.value) emailError.value = checkEmail(value);
		},
	);

	async function submit() {
		nameError.value = checkName(name.value);
		emailError.value = checkEmail(email.value);
		const invalid = [
			nameError.value ? "form-name" : "",
			emailError.value ? "form-email" : "",
		].filter(Boolean);
		const [first] = invalid;
		if (first) {
			status.value = `Couldn't create your account. ${invalid.length === 1 ? "There's 1 error" : `There are ${invalid.length} errors`} to fix.`;
			// Focus once the errors are in the page, so screen readers read the first one with its field.
			await nextTick();
			document.getElementById(first)?.focus();
			return;
		}
		status.value = "Your account is ready";
	}

	return (
		<form
			class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[24rem]"
			novalidate
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void submit();
			}}
		>
			<IField id="form-name" label="Full name" error={nameError.value} required={true}>
				{{
					default: (control: FieldControlProps) => (
						<IInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							autocomplete="name"
							v-model:value={name.value}
							onBlur={() => {
								// Only checks what people have typed, so tabbing past a field doesn't flag it.
								if (name.value) nameError.value = checkName(name.value);
							}}
						/>
					),
				}}
			</IField>
			<IField
				id="form-email"
				label="Email address"
				hint="We'll send a link to confirm it"
				error={emailError.value}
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
							v-model:value={email.value}
							onBlur={() => {
								if (email.value) emailError.value = checkEmail(email.value);
							}}
						/>
					),
				}}
			</IField>
			<IField id="form-company" label="Company (optional)">
				{{
					default: (control: FieldControlProps) => (
						<IInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							autocomplete="organization"
							v-model:value={company.value}
						/>
					),
				}}
			</IField>
			<div class="_display:flex _flex-wrap:wrap _align-items:center _gap:sm">
				<IButton type="submit" color="primary" label="Create account" />
				{/* Always in the page, so screen readers announce what it says. */}
				<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
					{status.value}
				</p>
			</div>
		</form>
	);
}
