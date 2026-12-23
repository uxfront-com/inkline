import "virtual:styleframe.css";
import IProgress from "../styled/IProgress.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The bar is `xl`, half done, at the bottom of the stage's `3rem` of padding. Each
// marker is `2rem` tall, from `1rem` down to the bar's top edge. The fill's lands in the middle of the
// first half and the track's in the middle of the second, where the track shows.
/**
 * The parts of a large progress bar that's half done.
 *
 * 1. **Track** — The root, a `<div role="progressbar">`. Its full width is the whole task.
 * 2. **Fill** — How much of the task is done, from the start edge. It's hidden from assistive technologies.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressAnatomy() {
	return (
		<div class="_display:flex _justify-content:center _max-width:[100%]">
			<div
				inert
				class="_position:relative _width:[20rem] _max-width:[100%] _padding-top:[3rem] _padding-bottom:[1rem] _color:text"
			>
				<IProgress label="Uploading files" value={50} size="xl" />
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[1rem] _inset-inline-start:[75%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[1rem] _inset-inline-start:[25%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
