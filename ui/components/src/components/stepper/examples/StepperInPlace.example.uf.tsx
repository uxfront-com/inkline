import { computed, nextTick, ref, useTemplateRef, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IStepper from "../styled/IStepper.uf.tsx";
import type { StepperStep } from "../types.ts";

const NAMES = ["Your details", "Address", "Check your answers"];
const LAST = NAMES.length - 1;

/**
 * Three steps that change on one page. The page moves focus to the new step's heading, keeps the
 * answers, and says which steps are done and which can be reached. Your page changes its title too.
 *
 * @title In place
 * @category Components/Navigation/Stepper
 */
export default function StepperInPlace() {
	const step = ref("step-1");
	const furthest = ref(0);
	const name = ref("");
	const address = ref("");
	const error = ref("");
	const sent = ref(false);
	const form = useTemplateRef<HTMLFormElement>();

	const at = computed(() => Number(step.value.split("-")[1]) - 1);
	const missing = computed(() => [!name.value.trim(), !address.value.trim(), false]);
	const steps = computed(() =>
		NAMES.map((label, index): StepperStep => ({
			value: `step-${index + 1}`,
			label,
			status: index < furthest.value ? (missing.value[index] ? "error" : "done") : undefined,
			reachable: index <= furthest.value,
		})),
	);

	// Back, Continue and the Stepper all end up here.
	watch(step, async () => {
		error.value = "";
		sent.value = false;
		await nextTick();
		form.value?.querySelector("h3")?.focus();
	});

	async function next() {
		const first = missing.value.indexOf(true);
		if (missing.value[at.value]) {
			error.value = at.value === 0 ? "Enter your full name" : "Enter your address";
			await nextTick();
			form.value?.querySelector("input")?.focus();
		} else if (at.value < LAST) {
			furthest.value = Math.max(furthest.value, at.value + 1);
			step.value = `step-${at.value + 2}`;
		} else if (first === -1) {
			sent.value = true;
		} else {
			step.value = `step-${first + 1}`;
		}
	}

	return (
		<div class="_display:flex _flex-direction:column _gap:lg _width:full">
			<IStepper v-model:value={step.value} steps={steps.value} label="Sign up" />
			<form
				ref={form}
				class="_display:flex _flex-direction:column _gap:md _max-width:[24rem]"
				novalidate
				onSubmit={(event: SubmitEvent) => {
					event.preventDefault();
					void next();
				}}
			>
				<h3 tabindex="-1" class="_margin:0 _font-size:md _font-weight:semibold">
					{NAMES[at.value]}
				</h3>
				{at.value === 0 ? (
					<IField id="stepper-name" label="Full name" error={error.value}>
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
				) : null}
				{at.value === 1 ? (
					<IField id="stepper-address" label="Street and number" error={error.value}>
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
									v-model:value={address.value}
								/>
							),
						}}
					</IField>
				) : null}
				{at.value === LAST ? (
					<dl class="_display:grid _grid-template-columns:[1fr_1fr] _gap:sm _margin:0">
						<dt>Full name</dt>
						<dd class="_margin:0 _overflow-wrap:[anywhere]">{name.value || "Missing"}</dd>
						<dt>Street and number</dt>
						<dd class="_margin:0 _overflow-wrap:[anywhere]">{address.value || "Missing"}</dd>
					</dl>
				) : null}
				<div class="_display:flex _gap:sm">
					{at.value > 0 ? (
						<IButton
							variant="outline"
							label="Back"
							onClick={() => (step.value = `step-${at.value}`)}
						/>
					) : null}
					<IButton
						type="submit"
						color="primary"
						label={at.value === LAST ? "Sign up" : "Continue"}
					/>
				</div>
				<p role="status" class="_margin:0">
					{sent.value ? "You're signed up." : ""}
				</p>
			</form>
		</div>
	);
}
