import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";
import type { FormError } from "../types.ts";
import { dataOf, messageFor, replaceError } from "./checks";
import { booking, errorsFrom } from "./schema";

const FORM = "booking";

/** What the schema finds wrong. The controls' ids start with the form's. */
const find = async (): Promise<Array<FormError>> => {
	const found = await errorsFrom(booking, dataOf(FORM));
	return found.map((error) => (error.name ? { ...error, id: `${FORM}-${error.name}` } : error));
};

/**
 * Checking with a schema. Any that follows Standard Schema works, like one of Zod, Valibot or ArkType,
 * and this one is written out by hand, so there's nothing to install.
 *
 * @requires interactivity
 * @category Components/Forms/Form
 */
export default function FormSchema() {
	const errors = ref<Array<FormError>>([]);
	const loading = ref(false);
	const status = ref("");
	const guests = ref("");
	const date = ref("");

	async function check(name: string) {
		const found = await find();
		errors.value = replaceError(errors.value, name, found, ["guests", "date"]);
	}

	async function send() {
		status.value = "";
		loading.value = true;
		errors.value = await find();
		loading.value = false;
		if (errors.value.length === 0) status.value = "Your table is booked";
	}

	return (
		<IForm
			id="booking"
			class="_width:full _max-width:[26rem]"
			v-model:errors={errors.value}
			loading={loading.value}
			status={status.value}
			onCheck={(name: string) => {
				void check(name);
			}}
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void send();
			}}
		>
			<IField
				id="booking-guests"
				label="Guests"
				error={messageFor(errors.value, "guests")}
				hint="From 1 to 8"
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
							name="guests"
							inputmode="numeric"
							autocomplete="off"
							v-model:value={guests.value}
						/>
					),
				}}
			</IField>
			<IField
				id="booking-date"
				label="Date"
				error={messageFor(errors.value, "date")}
				hint="Like 2027-03-14"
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
							name="date"
							autocomplete="off"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
			<IButton type="submit" color="primary" label="Book a table" loading={loading.value} />
		</IForm>
	);
}
