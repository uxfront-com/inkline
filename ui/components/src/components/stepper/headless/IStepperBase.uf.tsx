import { computed, defineModel, isDev, onMounted, watch } from "@uxfront/unframework";

import {
	currentIndex,
	elementOf,
	isCurrent,
	keyOf,
	noteOf,
	problemsOf,
	stepperMistakes,
	summaryOf,
	wordsOf,
} from "../steps";
import type { StepperBaseProps } from "../types.ts";

// A named list of the steps of a task, with one marked as current. It owns the list and the way back
// to a step, and the page keeps the rest: what's in each step, Back and Continue, and which are done.
//
// The line in `<details>` is for a layout with no room for the names. A stylesheet shows it there, and
// lays the list out by whether it's open, so it needs no script. The list stays out of it, since a
// closed one would hide the list from every other layout too.
//
// `aria-current` goes on the link, the button or the text, and not on the `<li>`, where TalkBack says
// nothing for it. The two branches draw the same content, since text can't have a click listener, and
// a part of its own would be one more component for the packages to export.
//
// The list is drawn from `steps` itself. On Solid, rows made anew on each change would lose the focus
// of a pressed step.
//
// On Astro, which runs no client code, a step with an `href` works, and a button does nothing.
export default function IStepperBase({
	steps,
	label = "Steps",
	ariaLabelledby,
	labels,
	orientation = "horizontal",
	size = "md",
	color,
}: StepperBaseProps) {
	const value = defineModel<string>("value", { default: "" });
	const current = computed(() => currentIndex(steps, value.value));
	const mistakes = computed(() => stepperMistakes(steps, value.value));

	// A link goes to its page, and that page says which step is current. Only a button sets it here.
	function press(index: number) {
		const step = steps[index];
		if (step && elementOf(step) === "button" && index !== current.value) value.value = step.value;
	}

	// Once it's in the page, since a server render is no place for a warning.
	onMounted(() => {
		if (isDev) {
			for (const mistake of mistakes.value.split("\n")) {
				if (mistake) console.warn(`[IStepper] ${mistake}`);
			}
		}
	});

	// One string, so new step objects with the same mistake don't repeat the warning.
	watch(mistakes, (text) => {
		if (isDev) {
			for (const mistake of text.split("\n")) {
				if (mistake) console.warn(`[IStepper] ${mistake}`);
			}
		}
	});

	return (
		<div data-orientation={orientation} data-size={size} data-color={color}>
			<details data-slot="summary">
				<summary data-slot="trigger">
					{/* The spaces keep the parts apart for screen readers, as in "Step 2 of 3 Address". */}
					<span data-slot="count">{summaryOf(steps, value.value, labels)}</span>{" "}
					<span data-slot="name">{steps[current.value]?.label}</span>{" "}
					{problemsOf(steps, labels).map((problem, index) => (
						<span key={index} data-slot="problem">
							{problem}{" "}
						</span>
					))}
				</summary>
			</details>
			{/* `role="list"` keeps it a list in Safari, which drops the role from a list without markers. */}
			<ol
				data-slot="list"
				role="list"
				aria-label={ariaLabelledby ? undefined : label}
				aria-labelledby={ariaLabelledby}
			>
				{steps.map((step, index) => (
					<li
						key={keyOf(steps, step, index)}
						data-slot="step"
						data-status={step.status ?? "todo"}
						data-current={isCurrent(current.value, index) ? "" : undefined}
						data-optional={step.optional ? "" : undefined}
					>
						{elementOf(step) === "span" ? (
							<span
								data-slot="control"
								aria-current={isCurrent(current.value, index) ? "step" : undefined}
							>
								<span data-slot="content">
									<span data-slot="marker">
										<span data-slot="number">{index + 1}</span>
										{step.status ? (
											<svg
												viewBox="0 0 16 16"
												width="16"
												height="16"
												fill="none"
												stroke="currentColor"
												stroke-width="2"
												stroke-linecap="round"
												stroke-linejoin="round"
												aria-hidden="true"
											>
												<path d={step.status === "done" ? "m3.5 8.5 3 3 6-7" : "M8 3v6m0 3v.5"} />
											</svg>
										) : null}
									</span>{" "}
									<span data-slot="label">{step.label}</span>
									<span data-slot="state">
										{`, ${wordsOf(step, isCurrent(current.value, index), labels)}`}
									</span>
									{/* The state already says it, so screen readers would hear it twice. */}
									{noteOf(step, labels) ? (
										<span data-slot="note" aria-hidden="true">
											{noteOf(step, labels)}
										</span>
									) : null}
								</span>
							</span>
						) : (
							<component
								is={elementOf(step) === "a" ? "a" : "button"}
								data-slot="control"
								type={elementOf(step) === "a" ? undefined : "button"}
								href={elementOf(step) === "a" ? step.href : undefined}
								aria-current={isCurrent(current.value, index) ? "step" : undefined}
								onClick={() => press(index)}
							>
								<span data-slot="content">
									<span data-slot="marker">
										<span data-slot="number">{index + 1}</span>
										{step.status ? (
											<svg
												viewBox="0 0 16 16"
												width="16"
												height="16"
												fill="none"
												stroke="currentColor"
												stroke-width="2"
												stroke-linecap="round"
												stroke-linejoin="round"
												aria-hidden="true"
											>
												<path d={step.status === "done" ? "m3.5 8.5 3 3 6-7" : "M8 3v6m0 3v.5"} />
											</svg>
										) : null}
									</span>{" "}
									<span data-slot="label">{step.label}</span>
									<span data-slot="state">
										{`, ${wordsOf(step, isCurrent(current.value, index), labels)}`}
									</span>
									{noteOf(step, labels) ? (
										<span data-slot="note" aria-hidden="true">
											{noteOf(step, labels)}
										</span>
									) : null}
								</span>
							</component>
						)}
					</li>
				))}
			</ol>
		</div>
	);
}
