import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IStepper from "../styled/IStepper.uf.tsx";
import type { StepperStep } from "../types.ts";

const colors = ["primary", "neutral"] as const;
const steps: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done" },
	{ value: "address", label: "Address", status: "error" },
	{ value: "delivery", label: "Delivery", reachable: true },
	{ value: "payment", label: "Payment" },
];

/**
 * A `primary` Stepper, and a `neutral` one, which takes the color of the text. A step that needs a fix
 * is red in both.
 *
 * @category Components/Navigation/Stepper
 */
export default function StepperColors() {
	const step = ref("delivery");
	return (
		<div class="_display:flex _flex-direction:column _gap:xl _width:full">
			{colors.map((color) => (
				<IStepper
					key={color}
					v-model:value={step.value}
					steps={steps}
					color={color}
					label={`Checkout, ${color}`}
				/>
			))}
		</div>
	);
}
