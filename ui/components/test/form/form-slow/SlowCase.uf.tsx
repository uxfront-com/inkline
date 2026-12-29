// A username a slow server checks as people leave it, in the styled Form. An answer shows only if the
// value is still the one it was asked about. Save sends it from outside the form, with no submit.
import { ref } from "@uxfront/unframework";

import IField from "../../../src/components/field/styled/IField.uf.tsx";
import IForm from "../../../src/components/form/styled/IForm.uf.tsx";
import type { FormError } from "../../../src/components/form/types.ts";
import IInput from "../../../src/components/input/styled/IInput.uf.tsx";
import { ask, now } from "./slow";

export default function SlowCase() {
	const errors = ref<Array<FormError>>([]);
	const user = ref("");
	const answers = ref(0);
	const loading = ref(false);

	async function check(name: string) {
		errors.value = errors.value.filter((error) => error.name !== name);
		const asked = now(name);
		const message = await ask(asked);
		answers.value += 1;
		if (!message || now(name) !== asked) {
			return;
		}
		errors.value = [...errors.value.filter((error) => error.name !== name), { name, message }];
	}

	async function save() {
		loading.value = true;
		await ask(user.value);
		errors.value = [{ name: "user", message: "Enter a username" }];
		loading.value = false;
	}

	return (
		<div>
			<IForm
				id="form"
				v-model:errors={errors.value}
				loading={loading.value}
				onCheck={(name: string) => {
					void check(name);
				}}
			>
				<IField
					id="user"
					label="Username"
					error={errors.value.find((error) => error.name === "user")?.message}
				>
					{{
						default: (control) => (
							<IInput
								id={control.id}
								name="user"
								v-model:value={user.value}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
							/>
						),
					}}
				</IField>
				<button id="next" type="button">
					Next
				</button>
			</IForm>
			<button
				id="save"
				type="button"
				onClick={() => {
					void save();
				}}
			>
				Save
			</button>
			<output id="answers">{answers.value}</output>
		</div>
	);
}
