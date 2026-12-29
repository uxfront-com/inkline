import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IStepper from "../styled/IStepper.uf.tsx";
import type { StepperStep } from "../types.ts";

const steps: Array<StepperStep> = [
	{ value: "about", label: "About you and the people you live with", status: "done" },
	{ value: "address", label: "Where you've lived in the last three years", status: "error" },
	{ value: "income", label: "Income, savings and investments", reachable: true },
	{ value: "documents", label: "Documents to upload", optional: true },
	{ value: "check", label: "Check your answers" },
];

/**
 * Top to bottom, in a narrow column where the names wrap. It never goes compact, so every name stays
 * in sight.
 *
 * @category Components/Navigation/Stepper
 */
export default function StepperVertical() {
	const step = ref("income");
	return (
		<div class="_max-width:[14rem]">
			<IStepper
				v-model:value={step.value}
				steps={steps}
				orientation="vertical"
				label="Application"
			/>
		</div>
	);
}
