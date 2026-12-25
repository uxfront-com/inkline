// What a Stepper shows and says, worked out from its props alone, so it's the same on the server, in
// the page and on Astro.

import type { StepperLabels, StepperStep } from "./types.ts";

const WORDS: Required<StepperLabels> = {
	current: "current step",
	done: "done",
	todo: "not done yet",
	error: "needs a fix",
	optional: "optional",
	summary: "Step {step} of {steps}",
};

const wordOf = (labels: StepperLabels | undefined, key: keyof StepperLabels) =>
	labels?.[key] ?? WORDS[key];

/**
 * The current step's place. A `value` that no step has gives the first one. It's a place and not a
 * `value`, so exactly one step is current even when two share theirs.
 */
export function currentIndex(steps: Array<StepperStep>, value: string): number {
	return Math.max(
		0,
		steps.findIndex((step) => step.value === value),
	);
}

/**
 * Whether the step at `index` is the current one. An attribute calls this and doesn't compare the two
 * itself: Qwik would keep the `index` it first drew, and leave the mark behind when a step moves.
 */
export function isCurrent(current: number, index: number): boolean {
	return index === current;
}

/** A step's key in its list, which stays its own when two steps share a `value` by mistake. */
export function keyOf(steps: Array<StepperStep>, step: StepperStep, index: number): string {
	return steps.findIndex((other) => other.value === step.value) === index
		? step.value
		: `${step.value} ${index}`;
}

/**
 * What a step is: plain text until people can go there, then a link to its page, or a button without
 * one. A disabled button would be a stop that leads nowhere.
 */
export function elementOf(step: StepperStep): "a" | "button" | "span" {
	if (!(step.reachable ?? step.status !== undefined)) {
		return "span";
	}
	return step.href ? "a" : "button";
}

/** What shows under a step's name, or an empty string. */
export function noteOf(step: StepperStep, labels?: StepperLabels): string {
	return [
		step.optional ? wordOf(labels, "optional") : "",
		step.status === "error" ? wordOf(labels, "error") : "",
	]
		.filter((word) => word !== "")
		.join(", ");
}

/**
 * A step's state in words, for people who hear it, since `aria-current` alone is silent in some
 * screen readers and nothing in ARIA means "done". The words that show come first, so the name people
 * hear starts with the one they see.
 */
export function wordsOf(step: StepperStep, current: boolean, labels?: StepperLabels): string {
	return [
		noteOf(step, labels),
		step.status === "done" ? wordOf(labels, "done") : "",
		// "current step" already says it isn't done.
		step.status === undefined && !current ? wordOf(labels, "todo") : "",
		current ? wordOf(labels, "current") : "",
	]
		.filter((word) => word !== "")
		.join(", ");
}

/** Where people are, like "Step 2 of 4", for the line the compact layout shows. */
export function summaryOf(
	steps: Array<StepperStep>,
	value: string,
	labels?: StepperLabels,
): string {
	return wordOf(labels, "summary")
		.replaceAll("{steps}", String(steps.length))
		.replaceAll("{step}", String(currentIndex(steps, value) + 1));
}

/** Each step with something to fix, like "Address, needs a fix", for the same line. */
export function problemsOf(steps: Array<StepperStep>, labels?: StepperLabels): Array<string> {
	return steps.flatMap((step) =>
		step.status === "error" ? [`${step.label}, ${wordOf(labels, "error")}`] : [],
	);
}

/** What's wrong with the steps, a line each, for a warning in development. */
export function stepperMistakes(steps: Array<StepperStep>, value: string): string {
	const values = steps.map((step) => step.value);
	const repeated = values.find((one, index) => values.indexOf(one) !== index);
	return [
		steps.length < 2 ? "has fewer than two steps: a task this short needs none." : "",
		repeated === undefined ? "" : `has two steps with the value "${repeated}": give each its own.`,
		// Nothing bound is an empty string, and starts on the first step.
		value === "" || values.includes(value)
			? ""
			: `has no step with the value "${value}", so it shows the first one as current.`,
	]
		.filter((mistake) => mistake !== "")
		.join("\n");
}
