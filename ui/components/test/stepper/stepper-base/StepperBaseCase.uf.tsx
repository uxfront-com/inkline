// A harness parent. `plain` gives the headless Stepper only its steps and a class, and `full` gives it
// every prop, bound to the page.
import { ref } from "@uxfront/unframework";

import IStepperBase from "../../../src/components/stepper/headless/IStepperBase.uf.tsx";
import type { StepperStep } from "../../../src/components/stepper/types.ts";

const steps: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done", href: "#cart" },
	{ value: "address", label: "Address", status: "error" },
	{ value: "pay", label: "Payment", optional: true },
];

export default function StepperBaseCase({ scenario = "plain" }: { scenario?: "plain" | "full" }) {
	const at = ref("pay");
	return (
		<div>
			{scenario === "plain" ? <IStepperBase class="mine" steps={steps} /> : null}
			{scenario === "full" ? (
				<>
					<IStepperBase
						v-model:value={at.value}
						steps={steps}
						label="Checkout"
						labels={{ current: "you are here", summary: "{step}/{steps}" }}
						orientation="vertical"
						size="lg"
						color="neutral"
					/>
					<output>{at.value}</output>
				</>
			) : null}
		</div>
	);
}
