import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IStepper from "../styled/IStepper.uf.tsx";
import type { StepperStep } from "../types.ts";

const DONE = 3;
const steps = [
	"Eligibility and residence",
	"Personal details and contacts",
	"The people in your household",
	"Jobs in the last five years",
	"Income, savings and investments",
	"Documents to upload",
	"Declarations and consent",
	"Check your answers",
].map((label, index): StepperStep => ({
	value: `step-${index + 1}`,
	label,
	status: index < DONE ? "done" : undefined,
	// The furthest step people reached stays open to them once they go back.
	reachable: index <= DONE,
}));

/**
 * Eight steps with long names, with the room they have and in a narrow column. There, one line names
 * the current step, and opens the rest.
 *
 * @category Components/Navigation/Stepper
 */
export default function StepperLong() {
	const step = ref("step-4");
	return (
		<div class="_display:flex _flex-direction:column _gap:xl _width:full">
			<IStepper v-model:value={step.value} steps={steps} label="Application" />
			<div class="_max-width:[18rem]">
				<IStepper
					v-model:value={step.value}
					steps={steps}
					label="Application, in a narrow column"
				/>
			</div>
		</div>
	);
}
