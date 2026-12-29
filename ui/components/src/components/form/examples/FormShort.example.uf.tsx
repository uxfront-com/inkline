import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";
import type { FormError } from "../types.ts";
import { checkEmail, dataOf, findErrors, messageFor, replaceError, textOf, wait } from "./checks";
import type { Checks } from "./checks.ts";

const FORM = "sign-in";
const CHECKS: Checks = {
	email: checkEmail,
	password: (data) => (data.get("password") ? undefined : "Enter your password"),
};

/**
 * Signing in, with two fields and no summary. A failed submit moves focus to the first wrong field, and
 * a status message says the heading. The server refuses any password but "open sesame", and that's the
 * one value that's cleared after an error.
 *
 * @requires interactivity
 * @category Components/Forms/Form
 */
export default function FormShort() {
	const errors = ref<Array<FormError>>([]);
	const loading = ref(false);
	const status = ref("");
	const email = ref("");
	const password = ref("");

	function check(field: string) {
		errors.value = replaceError(errors.value, field, findErrors(FORM, CHECKS), Object.keys(CHECKS));
	}

	async function send() {
		status.value = "";
		errors.value = findErrors(FORM, CHECKS);
		if (errors.value.length > 0) return;
		const isRight = textOf(dataOf(FORM), "password") === "open sesame";
		loading.value = true;
		await wait(800);
		loading.value = false;
		if (isRight) {
			status.value = "You're signed in";
			return;
		}
		password.value = "";
		errors.value = [
			{
				name: "password",
				id: "sign-in-password",
				message: "That password doesn't match this email address. Enter it again.",
			},
		];
	}

	return (
		<IForm
			id="sign-in"
			class="_width:full _max-width:[26rem]"
			v-model:errors={errors.value}
			loading={loading.value}
			status={status.value}
			summary={false}
			heading="We couldn't sign you in"
			onCheck={check}
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void send();
			}}
		>
			<IField
				id="sign-in-email"
				label="Email address"
				error={messageFor(errors.value, "email")}
				required={true}
			>
				{{
					default: (control) => (
						<IInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="email"
							type="email"
							autocomplete="username"
							v-model:value={email.value}
						/>
					),
				}}
			</IField>
			<IField
				id="sign-in-password"
				label="Password"
				error={messageFor(errors.value, "password")}
				required={true}
			>
				{{
					default: (control) => (
						<IInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="password"
							type="password"
							autocomplete="current-password"
							v-model:value={password.value}
						/>
					),
				}}
			</IField>
			<IButton
				type="submit"
				color="primary"
				label="Sign in"
				loading={loading.value}
				loadingLabel="Signing in"
			/>
		</IForm>
	);
}
