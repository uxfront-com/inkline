import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICheckboxGroup from "../../checkbox/styled/ICheckboxGroup.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IRadioGroup from "../../radio/styled/IRadioGroup.uf.tsx";
import ISelect from "../../select/styled/ISelect.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";
import type { FormError } from "../types.ts";
import { checkEmail, findErrors, messageFor, replaceError } from "./checks";
import type { Checks } from "./checks.ts";

const FORM = "order";
const CHECKS: Checks = {
	email: checkEmail,
	delivery: (data) => (data.has("delivery") ? undefined : "Choose how you'd like it delivered"),
	extras: (data) => (data.has("extras") ? undefined : "Choose at least one extra"),
	country: (data) => (data.get("country") ? undefined : "Choose a country"),
};
const DELIVERIES = [
	{ value: "post", label: "By post" },
	{ value: "pickup", label: "Pick it up in the shop" },
];
const EXTRAS = [
	{ value: "card", label: "A card" },
	{ value: "wrapping", label: "Gift wrapping" },
];
const COUNTRIES = [
	{ value: "ie", label: "Ireland" },
	{ value: "pt", label: "Portugal" },
	{ value: "ro", label: "Romania" },
];

// Room below the button, so the Select's list opens whole in a docs frame, which is as tall as the
// example.
/**
 * A failed submit, with a link to each kind of control: a text field, a Radio Group, a Checkbox Group
 * and a Select. A group needs an `id` too, so its link goes somewhere before the script runs.
 *
 * @requires interactivity
 * @category Components/Forms/Form
 */
export default function FormErrors() {
	const errors = ref<Array<FormError>>([]);
	const status = ref("");
	const email = ref("");
	const delivery = ref<string | undefined>(undefined);
	const extras = ref<Array<string>>([]);
	const country = ref("");

	function check(field: string) {
		errors.value = replaceError(errors.value, field, findErrors(FORM, CHECKS), Object.keys(CHECKS));
	}

	function send() {
		errors.value = findErrors(FORM, CHECKS);
		status.value = errors.value.length === 0 ? "Order placed" : "";
	}

	return (
		<IForm
			id="order"
			class="_width:full _max-width:[26rem] _padding-bottom:[6rem]"
			v-model:errors={errors.value}
			status={status.value}
			onCheck={check}
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				send();
			}}
		>
			<IField
				id="order-email"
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
			<IRadioGroup
				id="order-delivery"
				name="delivery"
				legend="How would you like it delivered?"
				options={DELIVERIES}
				error={messageFor(errors.value, "delivery")}
				v-model:value={delivery.value}
			/>
			<IField
				id="order-extras"
				control="checkbox-group"
				hint="Choose at least one"
				error={messageFor(errors.value, "extras")}
			>
				{{
					default: (control) => (
						<ICheckboxGroup
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							disabled={control.disabled}
							size={control.size}
							name="extras"
							legend="What should we add?"
							options={EXTRAS}
							v-model:value={extras.value}
						/>
					),
				}}
			</IField>
			<IField
				id="order-country"
				label="Country"
				error={messageFor(errors.value, "country")}
				required={true}
			>
				{{
					default: (control) => (
						<ISelect
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="country"
							placeholder="Choose a country"
							options={COUNTRIES}
							v-model:value={country.value}
						/>
					),
				}}
			</IField>
			<IButton type="submit" color="primary" label="Place order" />
		</IForm>
	);
}
