import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IStepper from "../styled/IStepper.uf.tsx";
import type { StepperStep } from "../types.ts";

const sizes = ["sm", "md", "lg"] as const;
const steps: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done" },
	{ value: "address", label: "Address", reachable: true },
	{ value: "payment", label: "Payment" },
];

/**
 * The three sizes, from `sm` to `lg`.
 *
 * @category Components/Navigation/Stepper
 */
export default function StepperSizes() {
	const step = ref("address");
	return (
		<div class="_display:flex _flex-direction:column _gap:xl _width:full">
			{sizes.map((size) => (
				<IStepper
					key={size}
					v-model:value={step.value}
					steps={steps}
					size={size}
					label={`Checkout, ${size}`}
				/>
			))}
		</div>
	);
}
