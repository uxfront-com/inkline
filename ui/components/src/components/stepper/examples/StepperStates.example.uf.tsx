import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IStepper from "../styled/IStepper.uf.tsx";
import type { StepperStep } from "../types.ts";

const steps: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done" },
	{ value: "address", label: "Address", status: "error" },
	{ value: "delivery", label: "Delivery", reachable: true },
	{ value: "gift", label: "Gift note", optional: true },
	{ value: "payment", label: "Payment" },
];

/**
 * The five states: done, failed, current, optional and not done yet.
 *
 * @category Components/Navigation/Stepper
 */
export default function StepperStates() {
	const step = ref("delivery");
	return (
		<div class="_width:full">
			<IStepper v-model:value={step.value} steps={steps} label="Checkout" />
		</div>
	);
}
