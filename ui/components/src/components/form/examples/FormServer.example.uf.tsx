import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";
import type { FormError } from "../types.ts";
import { checkEmail, checkName, findErrors, messageFor, replaceError } from "./checks";

const FORM = "workshop";
const CHECKS = { name: checkName, email: checkEmail };

/**
 * A page that arrives with a server's errors: one about the whole form, as text, and one with a link to
 * its field. The summary, its links and each field's error are in the server's markup, so they work with
 * no script. With one, focus goes to the summary, unless something else has it.
 *
 * @requires interactivity
 * @category Components/Forms/Form
 */
export default function FormServer() {
	const errors = ref<Array<FormError>>([
		{ message: "The morning workshop is full. Your place in the afternoon is free." },
		{
			name: "email",
			id: "workshop-email",
			message: "ada@example is missing its ending, like .com",
		},
	]);
	const status = ref("");
	const name = ref("Ada");
	const email = ref("ada@example");

	function check(field: string) {
		errors.value = replaceError(errors.value, field, findErrors(FORM, CHECKS), Object.keys(CHECKS));
	}

	function send() {
		errors.value = findErrors(FORM, CHECKS);
		status.value = errors.value.length === 0 ? "You're on the list for the afternoon" : "";
	}

	return (
		<IForm
			id="workshop"
			class="_width:full _max-width:[26rem]"
			v-model:errors={errors.value}
			status={status.value}
			onCheck={check}
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				send();
			}}
		>
			<IField
				id="workshop-name"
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
				id="workshop-email"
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
			<IButton type="submit" color="primary" label="Book a place" />
		</IForm>
	);
}
