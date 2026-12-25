import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IStepper from "../styled/IStepper.uf.tsx";
import type { StepperStep } from "../types.ts";

const steps: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done" },
	{ value: "address", label: "Address", reachable: true },
	{ value: "gift", label: "Gift note", optional: true },
];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. A vertical Stepper looks the same at any width, so its marks are where the numbers
// expect them on a phone too: at `lg` each is 2.25rem tall and 3.5rem below the one before. Under it is
// a horizontal one with too little room, which shows the compact line. The dashed outlines are only in
// the diagram, since the container and a step draw no edge. The last one is around the second step, its
// mark and focus ring included.
/**
 * The parts of a stepper, top to bottom and compact. The dashed outlines are only in the diagram.
 *
 * 1. **Container** — What holds it all, with no edge and no background.
 * 2. **Step** — One part of the task, in an ordered list. People can press it once they've reached it.
 * 3. **Mark** — The step's number, or an icon once it's done or needs a fix.
 * 4. **Name** — A few words, the same as the heading of the step's page.
 * 5. **Note** — Optional. "optional" or "needs a fix", under the name.
 * 6. **Line** — Decoration between two marks.
 * 7. **Focus ring** — The outline around the mark, on keyboard focus.
 * 8. **Compact line** — Where people are, in place of the names. It shows only when there's little room, and opens the whole list.
 *
 * @category Components/Navigation/Stepper
 */
export default function StepperAnatomy() {
	const step = ref("address");
	return (
		<div
			inert
			class="_box-sizing:[border-box] _width:[23rem] _max-width:[100%] _margin-inline:[auto] _padding-inline:[2.5rem] _padding-block:[1rem] _display:flex _flex-direction:column _gap:[3rem]"
		>
			<div class="_position:relative _outline-width:[1px] _outline-style:dashed _outline-color:text-weak _outline-offset:[0.5rem]">
				<IStepper
					v-model:value={step.value}
					steps={steps}
					orientation="vertical"
					size="lg"
					label="Checkout"
				/>
				<span
					aria-hidden="true"
					class="_position:absolute _top:[3.125rem] _inset-inline-start:[-0.375rem] _inset-inline-end:[0.5rem] _height:[3rem] _outline-width:[1px] _outline-style:dashed _outline-color:text-weak"
				/>
				{/* The focus ring, drawn over the second mark as `useStepperRecipe` draws it on
				 `:focus-visible`: 2px solid `@color.focus`, 2px outside it. */}
				<span
					aria-hidden="true"
					class="_position:absolute _top:[3.5rem] _inset-inline-start:[0] _width:[2.25rem] _height:[2.25rem] _border-radius:full _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[-1.125rem] _inset-inline-end:[-2.5rem] _width:[2.5rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[4rem] _inset-inline-end:[-2.5rem] _width:[3rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[0.5rem] _inset-inline-start:[-2.5rem] _width:[2.5rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[0.5rem] _inset-inline-end:[-2.5rem] _width:[calc(100%_-_3.125rem)] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[8.75rem] _inset-inline-end:[-2.5rem] _width:[calc(100%_-_4.25rem)] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[2.25rem] _inset-inline-start:[-2.5rem] _width:[3.625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _top:[4rem] _inset-inline-start:[-2.5rem] _width:[2.25rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						7
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
			<div class="_position:relative">
				<IStepper v-model:value={step.value} steps={steps} label="Checkout, compact" />
				<span
					aria-hidden="true"
					data-anatomy="8"
					class="_position:absolute _top:[0.0625rem] _inset-inline-end:[-2.5rem] _width:[2.5rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						8
					</span>
				</span>
			</div>
		</div>
	);
}
