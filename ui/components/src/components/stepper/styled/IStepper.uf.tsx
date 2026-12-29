import { defineModel } from "@uxfront/unframework";
import { stepperRecipe } from "virtual:styleframe";

import IStepperBase from "../headless/IStepperBase.uf.tsx";
import type { StepperProps } from "../types.ts";

/**
 * The styled Stepper: the headless list of steps with the theme's stepper recipe. It shows people
 * which step of a longer task they're on, what's done and what's left, and takes them back to a step
 * they've reached. A horizontal one with little room shows its marks in a row, under one line that
 * names the current step and opens the whole list.
 */
export default function IStepper({
	steps,
	label = "Steps",
	ariaLabelledby,
	labels,
	orientation = "horizontal",
	size = "md",
	color = "primary",
}: StepperProps) {
	const value = defineModel<string>("value", { default: "" });

	return (
		<IStepperBase
			class={stepperRecipe({ color, orientation, size })}
			v-model:value={value.value}
			steps={steps}
			label={label}
			ariaLabelledby={ariaLabelledby}
			labels={labels}
			orientation={orientation}
			size={size}
			color={color}
		/>
	);
}
