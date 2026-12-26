import type { StepperRecipeProps } from "../../recipes.ts";

/** One step of a task. */
export interface StepperStep {
	/** The step's key, unique in its list. */
	value: string;
	/** The step's name, a few words long, and the same as its page's heading. */
	label: string;
	/** Whether the step is done, or has something to fix. Leave it out for a step that's still to do. */
	status?: "done" | "error";
	/** Says that people can leave the step out. */
	optional?: boolean;
	/** The step's page. The step is a link to it once people can go there, and a button without one. */
	href?: string;
	/** Whether people can go to the step. By default they can once it has a `status`. */
	reachable?: boolean;
}

/** The words the Stepper adds, in your language. */
export interface StepperLabels {
	/** Says which step people are on, `"current step"` by default. */
	current?: string;
	/** Says that a step is done, `"done"` by default. */
	done?: string;
	/** Says that a step is still to do, `"not done yet"` by default. */
	todo?: string;
	/** Says that a step has something to fix, `"needs a fix"` by default. It shows under the name. */
	error?: string;
	/** Says that people can leave a step out, `"optional"` by default. It shows under the name. */
	optional?: string;
	/**
	 * The line for narrow places, `"Step {step} of {steps}"` by default, where `{step}` and `{steps}`
	 * stand for the current step's number and how many there are.
	 */
	summary?: string;
}

export interface StepperBaseProps extends Pick<
	StepperRecipeProps,
	"color" | "orientation" | "size"
> {
	/** Every step, in order. */
	steps: Array<StepperStep>;
	/** Names the list, `"Steps"` by default. Use it in place of `aria-label`, which lands on the root. */
	label?: string;
	/** The id of a visible heading that names the list, in place of `label`. */
	ariaLabelledby?: string;
	/** The words the Stepper adds, in your language. */
	labels?: StepperLabels;
}

export type StepperProps = StepperBaseProps;
