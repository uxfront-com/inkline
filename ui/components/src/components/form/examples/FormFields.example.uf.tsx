import { nextTick, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IRadioGroup from "../../radio/styled/IRadioGroup.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";
import type { FormError } from "../types.ts";
import { findErrors, messageFor, replaceError } from "./checks";
import type { Checks } from "./checks.ts";

const ALLERGIES = [
	{ value: "yes", label: "Yes" },
	{ value: "no", label: "No" },
];

/** The checks of the fields that are in the page now. */
const checksFor = (guests: Array<number>): Checks => {
	const names = guests.map((guest, index): [string, Checks[string]] => [
		`guest-${guest}`,
		(data) => (data.get(`guest-${guest}`) ? undefined : `Enter guest ${index + 1}'s name`),
	]);
	return {
		...Object.fromEntries(names),
		allergy: (data) => (data.has("allergy") ? undefined : "Say if anyone has a food allergy"),
		foods: (data) =>
			!data.has("foods") || data.get("foods")
				? undefined
				: "Enter the foods to leave out, like peanuts",
	};
};

const focusGuest = (guest: number | undefined) =>
	document.getElementById(`guests-guest-${guest}`)?.focus();

/**
 * Guests that people add and remove, and a question that shows once it applies. A field that goes takes
 * its error with it. Adding one moves focus to it, and removing one moves focus to the field beside it.
 *
 * @requires interactivity
 * @category Components/Forms/Form
 */
export default function FormFields() {
	const errors = ref<Array<FormError>>([]);
	const status = ref("");
	const guests = ref([1]);
	const last = ref(1);
	const allergy = ref<string | undefined>(undefined);
	const foods = ref("");

	function remove(gone: number) {
		const before = guests.value;
		const place = before.indexOf(gone);
		guests.value = before.filter((other) => other !== gone);
		void nextTick().then(() => focusGuest(before[place - 1] ?? before[place + 1]));
	}

	return (
		<IForm
			id="guests"
			class="_width:full _max-width:[26rem]"
			v-model:errors={errors.value}
			status={status.value}
			onCheck={(name: string) => {
				const checks = checksFor(guests.value);
				errors.value = replaceError(
					errors.value,
					name,
					findErrors("guests", checks),
					Object.keys(checks),
				);
			}}
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				errors.value = findErrors("guests", checksFor(guests.value));
				status.value = errors.value.length === 0 ? "Your guests are on the list" : "";
			}}
		>
			<fieldset class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:sm _min-width:[0] _margin:0 _padding:0 _border-width:[0] _font-size:sm">
				<legend class="_padding:0 _margin-bottom:sm _font-weight:medium">Who's coming?</legend>
				{guests.value.map((guest, index) => (
					<div
						key={guest}
						class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _gap:xs _width:full"
					>
						<IField
							id={`guests-guest-${guest}`}
							class="_flex:[1_1_12rem]"
							label={`Guest ${index + 1}`}
							error={messageFor(errors.value, `guest-${guest}`)}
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
										name={`guest-${guest}`}
										autocomplete="off"
									/>
								),
							}}
						</IField>
						{guests.value.length > 1 ? (
							<IButton
								class="_margin-top:[2.0625rem]"
								variant="ghost"
								label="Remove"
								ariaLabel={`Remove guest ${index + 1}`}
								onClick={() => remove(guest)}
							/>
						) : null}
					</div>
				))}
				<IButton
					variant="outline"
					size="sm"
					label="Add a guest"
					onClick={() => {
						last.value += 1;
						guests.value = [...guests.value, last.value];
						void nextTick().then(() => focusGuest(last.value));
					}}
				/>
			</fieldset>
			<IRadioGroup
				id="guests-allergy"
				name="allergy"
				legend="Does anyone have a food allergy?"
				orientation="horizontal"
				options={ALLERGIES}
				error={messageFor(errors.value, "allergy")}
				v-model:value={allergy.value}
			/>
			{allergy.value === "yes" ? (
				<IField
					id="guests-foods"
					label="Which foods should we leave out?"
					error={messageFor(errors.value, "foods")}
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
								name="foods"
								autocomplete="off"
								v-model:value={foods.value}
							/>
						),
					}}
				</IField>
			) : null}
			<IButton type="submit" color="primary" label="Save guests" />
		</IForm>
	);
}
