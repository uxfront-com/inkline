import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IStepper from "../styled/IStepper.uf.tsx";
import type { StepperStep } from "../types.ts";

const steps: Array<StepperStep> = [
	{ value: "cart", label: "Cart", href: "#cart", status: "done" },
	{ value: "address", label: "Address", href: "#address", status: "done" },
	{ value: "delivery", label: "Delivery", href: "#delivery", reachable: true },
	{ value: "payment", label: "Payment", href: "#payment" },
];

/**
 * A checkout with a page for each step, so the steps people have reached are links.
 *
 * @category Components/Navigation/Stepper
 */
export default function StepperPlayground() {
	const step = ref("delivery");
	return (
		<div class="_width:full">
			<IStepper v-model:value={step.value} steps={steps} label="Checkout" />
		</div>
	);
}
