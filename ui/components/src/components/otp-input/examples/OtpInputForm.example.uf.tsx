import { nextTick, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IOtpInput from "../styled/IOtpInput.uf.tsx";
import { verify } from "./verify";

/**
 * A form with one six-digit code, its hint, a submit button and "Send a new code". `123456` is right,
 * `000000` has expired and anything else is wrong. The field is read-only while the code is checked,
 * and a refused code stays, with its message and focus.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputForm() {
	const code = ref("");
	const error = ref("");
	const status = ref("");
	const checking = ref(false);

	async function check() {
		if (checking.value) return;
		const entered = code.value;
		let problem = "Enter all 6 digits.";
		if (entered.length === 6) {
			checking.value = true;
			status.value = "Checking your code…";
			problem = await verify(entered);
			checking.value = false;
		}
		error.value = problem;
		status.value = problem ? "" : "Your phone number is confirmed.";
		if (problem) {
			// Once the message is in the page, so screen readers read it with the field.
			await nextTick();
			document.getElementById("security-code")?.focus();
		}
	}

	return (
		<form
			class="_display:flex _flex-direction:column _gap:md _min-width:[0]"
			novalidate
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void check();
			}}
		>
			<IField
				id="security-code"
				label="Security code"
				hint="The 6 digits we sent to the number ending in 42. They last 10 minutes."
				error={error.value}
				required={true}
			>
				{{
					default: (control) => (
						<IOtpInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							name="code"
							readonly={checking.value}
							v-model:value={code.value}
						/>
					),
				}}
			</IField>
			<div class="_display:flex _flex-wrap:wrap _gap:xs">
				<IButton type="submit" color="primary" label="Confirm" />
				<IButton
					variant="ghost"
					label="Send a new code"
					onClick={() => {
						error.value = "";
						status.value = "We sent a new code. It lasts 10 minutes.";
					}}
				/>
			</div>
			{/* Always in the page, so screen readers announce what it says, and tall enough that the form
			    keeps its size. */}
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm">
				{status.value}
			</p>
		</form>
	);
}
