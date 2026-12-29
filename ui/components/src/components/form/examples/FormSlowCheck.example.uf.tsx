import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";
import type { FormError } from "../types.ts";
import { dataOf, messageFor, textOf, wait } from "./checks";

const TAKEN = new Set(["ada", "grace"]);

const wrong = (message: string) => [{ name: "username", id: "profile-username", message }];

/** What a slow server says about a username, as the list a Form takes. */
const find = async (username: string): Promise<Array<FormError>> => {
	if (!username) return wrong("Enter a username");
	await wait(1500);
	return TAKEN.has(username) ? wrong(`${username} is taken. Try ${username}-lovelace.`) : [];
};

const typed = () => textOf(dataOf("profile"), "username");

/**
 * A username that a slow server checks as people leave it. An answer about a value that has changed
 * since is dropped, so an old one never shows on a new value.
 *
 * @requires interactivity
 * @category Components/Forms/Form
 */
export default function FormSlowCheck() {
	const errors = ref<Array<FormError>>([]);
	const loading = ref(false);
	const status = ref("");
	const username = ref("");

	async function check() {
		const asked = typed();
		// People are typing again, so what was wrong with the last value says nothing about this one.
		if (errors.value.length > 0) errors.value = [];
		const found = await find(asked);
		if (found.length > 0 && asked === typed() && !loading.value) errors.value = found;
	}

	async function send() {
		const asked = typed();
		status.value = "";
		loading.value = true;
		errors.value = await find(asked);
		loading.value = false;
		if (errors.value.length === 0) status.value = `Your username is ${asked}`;
	}

	return (
		<IForm
			id="profile"
			class="_width:full _max-width:[26rem]"
			v-model:errors={errors.value}
			loading={loading.value}
			status={status.value}
			summary={false}
			onCheck={() => {
				void check();
			}}
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void send();
			}}
		>
			<IField
				id="profile-username"
				label="Username"
				error={messageFor(errors.value, "username")}
				hint="ada and grace are taken"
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
							name="username"
							autocomplete="off"
							v-model:value={username.value}
						/>
					),
				}}
			</IField>
			<IButton
				type="submit"
				color="primary"
				label="Save username"
				loading={loading.value}
				loadingLabel="Saving"
			/>
		</IForm>
	);
}
