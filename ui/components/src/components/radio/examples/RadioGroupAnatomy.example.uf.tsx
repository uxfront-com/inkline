import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IRadioGroup from "../styled/IRadioGroup.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. A large group's legend, hint and error are small text whose lines stay close to
// `21.5px` tall, and each radio is a `40px` row, `16px` from the next. So the legend, hint and error
// are placed from the top, and the radios from the bottom, where the last row ends. A bracket value
// can't hold a `+`, so an offset added to the stage's padding goes in a margin.
/**
 * The parts of a large radio group with a hint and an error. The dot of the checked radio is
 * painted on its control, so it isn't an element of its own.
 *
 * 1. **Group** — The `<fieldset role="radiogroup">` that holds the radios, named by its legend.
 * 2. **Legend** — The question the radios answer.
 * 3. **Hint** — Help that applies to every option, shown when `hint` is set.
 * 4. **Error** — What to fix, shown when `error` is set, which marks the group invalid.
 * 5. **Options** — The box that holds the radios, and lays them out in a column or a row.
 * 6. **Radio** — The `<label>` of one option, which holds its control and its text.
 * 7. **Control** — The native `<input type="radio">`, with the dot painted on it when it's checked.
 * 8. **Label** — The text that names the option.
 * 9. **Focus ring** — The outline the control draws when it has keyboard focus.
 *
 * @title Anatomy
 * @category Components/Forms/RadioGroup
 */
export default function RadioGroupAnatomy() {
	const delivery = ref<string | undefined>("standard");
	return (
		<div
			inert
			class="_position:relative _display:flex _padding-y:[3rem] _padding-x:[2.5rem] _font-size:md"
		>
			<IRadioGroup
				size="lg"
				name="anatomy-delivery"
				legend="Delivery"
				hint="Leaves the same day"
				error="Choose one"
				class="_width:[12rem]"
				options={[
					{ value: "standard", label: "Standard" },
					{ value: "express", label: "Express" },
				]}
				v-model:value={delivery.value}
			/>
			{/* The root's box, which draws no border of its own. */}
			<span
				aria-hidden="true"
				class="_position:absolute _top:[3rem] _inset-inline-end:[2.5rem] _bottom:[3rem] _inset-inline-start:[2.5rem] _border-radius:md _outline-width:[1px] _outline-style:dashed _outline-color:text-weak _outline-offset:[8px]"
			/>
			{/* The options' box, which draws no border of its own: both radios and the gap between them. */}
			<span
				aria-hidden="true"
				class="_position:absolute _inset-inline-end:[2.5rem] _bottom:[3rem] _inset-inline-start:[2.5rem] _height:[6rem] _border-radius:md _outline-width:[1px] _outline-style:dashed _outline-color:text-weak _outline-offset:[5px]"
			/>
			{/* The first radio's box, which draws no border of its own. */}
			<span
				aria-hidden="true"
				class="_position:absolute _inset-inline-end:[2.5rem] _bottom:[3.5rem] _inset-inline-start:[2.5rem] _height:[2.5rem] _margin-bottom:[3rem] _border-radius:md _outline-width:[1px] _outline-style:dashed _outline-color:text-weak _outline-offset:[2px]"
			/>
			{/* The focus ring, drawn around the last control as `useRadioFieldRecipe.ts:63-68` draws it on
			    `:focus-visible`: 2px solid `@color.focus`, 2px outside the circle. */}
			<span
				aria-hidden="true"
				class="_position:absolute _bottom:[3.625rem] _inset-inline-start:[2.5rem] _width:[1.25rem] _height:[1.25rem] _border-radius:full _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
			/>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0] _height:[calc(1.25rem_-_8px)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[10.75px] _margin-top:[2.375rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[56px] _margin-top:[2.375rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[93.5px] _margin-top:[2.375rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _bottom:[5.375rem] _inset-inline-end:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_width:[calc(1rem_-_5px)] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _bottom:[76px] _margin-bottom:[2.375rem] _inset-inline-end:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_width:[calc(1rem_-_2px)] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="7"
				class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[3.125rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[1.875rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					7
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="8"
				class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[5.625rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[1.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					8
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="9"
				class="_position:absolute _bottom:[20px] _margin-bottom:[2.375rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					9
				</span>
				<span class="_width:[calc(1rem_-_3px)] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
