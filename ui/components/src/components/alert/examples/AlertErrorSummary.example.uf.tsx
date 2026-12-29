import { nextTick, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IAlert from "../styled/IAlert.uf.tsx";

const NAME_ERROR = "Enter your name";
const EMAIL_ERROR = "Enter an email address, like name@example.com";

/**
 * A form after a failed submit, with a summary that links to each field that's wrong. Sending it
 * again with errors moves focus to the summary, and `announce="assertive"` says what's in it. The
 * alert that says it worked is polite.
 *
 * @title Error summary
 * @category Components/Feedback/Alert
 */
export default function AlertErrorSummary() {
	const name = ref("");
	const email = ref("");
	const nameError = ref(NAME_ERROR);
	const emailError = ref(EMAIL_ERROR);
	const sent = ref(false);

	async function submit() {
		nameError.value = name.value.trim() ? "" : NAME_ERROR;
		emailError.value = email.value.includes("@") ? "" : EMAIL_ERROR;
		sent.value = !nameError.value && !emailError.value;
		// Focus once the summary is in the page.
		await nextTick();
		document.getElementById("alert-summary")?.focus();
	}

	return (
		<form
			class="_display:flex _flex-direction:column _gap:md"
			novalidate
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void submit();
			}}
		>
			{nameError.value || emailError.value ? (
				<IAlert
					id="alert-summary"
					type="error"
					heading={
						nameError.value && emailError.value ? "There are 2 problems" : "There's a problem"
					}
					headingLevel={3}
					announce="assertive"
					role="group"
					aria-label={
						nameError.value && emailError.value ? "There are 2 problems" : "There's a problem"
					}
					tabindex="-1"
				>
					<ul class="_padding-inline-start:[1.25rem]">
						{nameError.value ? (
							<li>
								<a href="#alert-name">{nameError.value}</a>
							</li>
						) : null}
						{emailError.value ? (
							<li>
								<a href="#alert-email">{emailError.value}</a>
							</li>
						) : null}
					</ul>
				</IAlert>
			) : null}
			{sent.value ? <IAlert type="success" announce="polite" heading="Invitation sent" /> : null}
			<IField id="alert-name" label="Name" error={nameError.value}>
				{{
					default: (control) => (
						<IInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							autocomplete="off"
							v-model:value={name.value}
						/>
					),
				}}
			</IField>
			<IField id="alert-email" label="Email" error={emailError.value}>
				{{
					default: (control) => (
						<IInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							type="email"
							autocomplete="off"
							v-model:value={email.value}
						/>
					),
				}}
			</IField>
			<div>
				<IButton type="submit" color="primary" label="Send invitation" />
			</div>
		</form>
	);
}
