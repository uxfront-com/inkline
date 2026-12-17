import "virtual:styleframe.css";
import ISpinner from "../styled/ISpinner.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The spinner is `6rem` wide from its font size, still, with its indicator where it
// starts, and its container outlined. It sits `3rem` in from the stage's sides and `3.5rem` in from
// its top and bottom, so the lines end on its parts: the container's at the outline, `3px` out and
// `1px` wide, the track's at the bottom of its stroke, `0.1875rem` above the `<svg>`'s bottom, and
// the indicator's at the outside of its stroke halfway along it, `7.72rem` from the stage's left and
// `4.51rem` from its top. The spinner doesn't mirror in RTL, so the indicator's marker keeps `_left`.
/**
 * The parts of a large spinner, drawn still.
 *
 * 1. **Container** — The `<svg>`, a square that turns as a whole, without taking up any more room.
 * 2. **Track** — A faint full circle. It shows the path the indicator follows.
 * 3. **Indicator** — A quarter of the circle at full strength. It turns around the track.
 *
 * @category Components/Feedback/Spinner
 */
export default function SpinnerAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div
				inert
				class="_position:relative _display:flex _padding-y:[3.5rem] _padding-x:[3rem] _color:text"
			>
				<ISpinner class="_font-size:[6rem] _animation-name:[none] _outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[3px]" />
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[50%] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[calc(1.5rem_-_4px)] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[1.9375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[0.5rem] _left:[7.72rem] _margin-left:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[2.76rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
