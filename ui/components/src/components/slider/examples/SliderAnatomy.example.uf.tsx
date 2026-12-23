import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISlider from "../styled/ISlider.uf.tsx";

const marks = [
	{ value: 0, label: "$0" },
	{ value: 50, label: "$50" },
	{ value: 100, label: "$100" },
];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The Slider sits `3rem` from the stage's top and bottom, and `2rem` from its sides. A
// number above it has a line down to its part, and the marks' number has one up to their labels.
/**
 * The parts of a large Slider with marks.
 *
 * 1. **Control** — The native `<input type="range">`, or two for a range. It's invisible, it covers the track, and it takes every press, drag and key. It holds the name and the value.
 * 2. **Track** — The whole scale, from the lowest value to the highest.
 * 3. **Fill** — The part of the track people picked: from the start to the thumb, or from thumb to thumb in a range.
 * 4. **Thumb** — Where the value is. It draws the native thumb, and the focus ring goes around it.
 * 5. **Marks** — Optional. Dots on the track with a label for each, for the values people know by name.
 *
 * @title Anatomy
 *
 * @category Components/Forms/Slider
 */
export default function SliderAnatomy() {
	const price = ref(50);
	return (
		<div
			inert
			class="_position:relative _box-sizing:[border-box] _width:[19rem] _padding-y:[3rem] _padding-x:[2rem]"
		>
			<ISlider size="lg" ariaLabel="Price" marks={marks} v-model:value={price.value} />
			{/* The input is invisible, so an outline shows where it is: all but the labels' line. */}
			<span
				aria-hidden="true"
				class="_position:absolute _top:[3rem] _inset-inline-end:[2rem] _bottom:[calc(3rem_+_1.25rem)] _inset-inline-start:[2rem] _border-radius:sm _outline-width:[1px] _outline-style:dashed _outline-color:text-weak"
			/>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[2.9rem] _z-index:[2] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text _height:[1.25rem]" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[13.25rem] _z-index:[2] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text _height:[1.75rem]" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[6.05rem] _z-index:[2] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[0] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text _height:[1.75rem]" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[9.5rem] _z-index:[2] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[0] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text _height:[1.25rem]" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[9.5rem] _z-index:[2] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text _height:[1.25rem]" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
			</span>
		</div>
	);
}
