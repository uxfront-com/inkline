import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";
import type { FormError } from "../types.ts";
import { checkEmail, checkName, findErrors, messageFor, replaceError, wait } from "./checks";

const FORM = "invitation";
const CHECKS = { name: checkName, email: checkEmail };

/**
 * An invitation. Send it empty, and the Form lists what's wrong and moves focus there. Each error goes
 * as people fix it, and a status says when it's sent.
 *
 * @requires interactivity
 * @category Components/Forms/Form
 */
export default function FormPlayground() {
	const errors = ref<Array<FormError>>([]);
	const loading = ref(false);
	const status = ref("");
	const name = ref("");
	const email = ref("");

	function check(field: string) {
		errors.value = replaceError(errors.value, field, findErrors(FORM, CHECKS), Object.keys(CHECKS));
	}

	async function send() {
		status.value = "";
		errors.value = findErrors(FORM, CHECKS);
		if (errors.value.length > 0) return;
		loading.value = true;
		// Your request goes here, and what your server finds wrong goes in `errors`.
		await wait(1200);
		loading.value = false;
		status.value = "Invitation sent";
	}

	return (
		<IForm
			id="invitation"
			class="_width:full _max-width:[26rem]"
			v-model:errors={errors.value}
			loading={loading.value}
			status={status.value}
			onCheck={check}
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void send();
			}}
		>
			<IField
				id="invitation-name"
				label="Name"
				error={messageFor(errors.value, "name")}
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
							name="name"
							autocomplete="name"
							v-model:value={name.value}
						/>
					),
				}}
			</IField>
			<IField
				id="invitation-email"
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
							autocomplete="email"
							v-model:value={email.value}
						/>
					),
				}}
			</IField>
			<IButton
				type="submit"
				color="primary"
				label="Send invitation"
				loading={loading.value}
				loadingLabel="Sending"
			/>
		</IForm>
	);
}
