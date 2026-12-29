// A whole page's use of the styled Form: it checks its fields, sends them in the background and shows
// what a server answers. `rules.ts` holds the checks and the server, whose answer the name picks. Every
// value is bound but `note`, which shows what a page that binds nothing keeps. `scenario="server"` is
// the page that comes back with errors when no script ran.
import { ref } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import ICheckboxGroup from "../../../src/components/checkbox/styled/ICheckboxGroup.uf.tsx";
import IField from "../../../src/components/field/styled/IField.uf.tsx";
import IForm from "../../../src/components/form/styled/IForm.uf.tsx";
import type { FormError } from "../../../src/components/form/types.ts";
import IInput from "../../../src/components/input/styled/IInput.uf.tsx";
import IRadioGroup from "../../../src/components/radio/styled/IRadioGroup.uf.tsx";
import ISelect from "../../../src/components/select/styled/ISelect.uf.tsx";
import { check, errorOf, send } from "./rules";

const DELIVERIES = [
	{ value: "post", label: "Post" },
	{ value: "pickup", label: "Pick up" },
];
const DAYS = [
	{ value: "mon", label: "Monday" },
	{ value: "tue", label: "Tuesday" },
];
const PLANS = [
	{ value: "a", label: "Plan A" },
	{ value: "b", label: "Plan B" },
];

export default function FormCase({
	scenario = "client",
	summary = true,
	size = "md",
}: {
	scenario?: string;
	summary?: boolean;
	size?: "sm" | "md" | "lg";
}) {
	const errors = ref<Array<FormError>>(
		scenario === "server"
			? [
					{ message: "This event is full" },
					{ name: "name", message: "Enter your name" },
					{ name: "delivery", message: "Pick a delivery" },
				]
			: [],
	);
	const loading = ref(false);
	const status = ref("");
	const sent = ref(0);
	const heard = ref(0);
	const checks = ref("");
	const hasCompany = ref(true);
	const name = ref("");
	const email = ref("");
	const password = ref("");
	const delivery = ref<string | undefined>(undefined);
	const days = ref<Array<string>>([]);
	const plan = ref("");
	const company = ref("Acme");

	async function submit() {
		heard.value += 1;
		status.value = "";
		errors.value = check();
		if (errors.value.length > 0) {
			return;
		}
		loading.value = true;
		sent.value += 1;
		try {
			const answer = await send();
			if (answer.some((error) => error.name === "password")) {
				password.value = "";
			}
			errors.value = answer;
			status.value = answer.length === 0 ? "Invitation sent" : "";
		} catch {
			status.value = "Check your connection, then send it again";
		}
		loading.value = false;
	}

	return (
		<div>
			<IForm
				id="form"
				action="/invite"
				method="post"
				size={size}
				v-model:errors={errors.value}
				loading={loading.value}
				status={status.value}
				summary={summary}
				onCheck={(field: string) => {
					checks.value = `${checks.value}${field} `;
					const now = errorOf(check(), field);
					if (now === errorOf(errors.value, field)) {
						return;
					}
					errors.value = [
						...errors.value.filter((error) => error.name !== field),
						...(now ? [{ name: field, message: now }] : []),
					];
				}}
				onSubmit={(event: SubmitEvent) => {
					event.preventDefault();
					void submit();
				}}
			>
				<IField id="name" label="Name" error={errorOf(errors.value, "name")}>
					{{
						default: (control) => (
							<IInput
								id={control.id}
								name="name"
								v-model:value={name.value}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
							/>
						),
					}}
				</IField>
				<IField id="email" label="Email" error={errorOf(errors.value, "email")}>
					{{
						default: (control) => (
							<IInput
								id={control.id}
								name="email"
								type="email"
								required={true}
								v-model:value={email.value}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
							/>
						),
					}}
				</IField>
				<IField id="password" label="Password" error={errorOf(errors.value, "password")}>
					{{
						default: (control) => (
							<IInput
								id={control.id}
								name="password"
								type="password"
								v-model:value={password.value}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
							/>
						),
					}}
				</IField>
				<IRadioGroup
					id="delivery"
					name="delivery"
					legend="Delivery"
					error={errorOf(errors.value, "delivery")}
					options={DELIVERIES}
					v-model:value={delivery.value}
				/>
				<ICheckboxGroup
					id="days"
					name="days"
					legend="Days"
					options={DAYS}
					v-model:value={days.value}
				/>
				<IField id="plan" label="Plan" error={errorOf(errors.value, "plan")}>
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								name="plan"
								options={PLANS}
								v-model:value={plan.value}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
							/>
						),
					}}
				</IField>
				<IField
					id="note"
					label="Note"
					hint={errors.value.length > 0 ? "You can skip it" : "Optional"}
				>
					{{
						default: (control) => (
							<IInput id={control.id} name="note" ariaDescribedby={control.ariaDescribedby} />
						),
					}}
				</IField>
				{hasCompany.value ? (
					<IField id="company" label="Company" error={errorOf(errors.value, "company")}>
						{{
							default: (control) => (
								<IInput
									id={control.id}
									name="company"
									v-model:value={company.value}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
								/>
							),
						}}
					</IField>
				) : null}
				<IButton type="submit" label="Send" loading={loading.value} />
				<IButton type="reset" label="Reset" />
			</IForm>
			<button
				id="toggle"
				type="button"
				onClick={() => {
					hasCompany.value = !hasCompany.value;
				}}
			>
				Toggle
			</button>
			<button
				id="full"
				type="button"
				onClick={() => {
					errors.value = [{ message: "This event is full" }];
				}}
			>
				Fill the event
			</button>
			<output id="heard">{heard.value}</output>
			<output id="sent">{sent.value}</output>
			<output id="checks">{checks.value}</output>
			<output id="state">{`${name.value}|${email.value}|${company.value}`}</output>
		</div>
	);
}
