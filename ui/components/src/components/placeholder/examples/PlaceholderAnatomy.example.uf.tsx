import "virtual:styleframe.css";
import IPlaceholder from "../styled/IPlaceholder.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The box is 8rem tall, under 2.5rem of padding, and its label is one line of 1.5rem in
// the middle, so the label starts 5.75rem down. Its marker's line ends 2px above that.
/**
 * The two parts of a placeholder.
 *
 * 1. **Box** — The root, a plain `<div>` with a dashed edge and a faint pattern. A class on it sets its height or its ratio.
 * 2. **Label** — What will go there, like "Hero image". It's text in the middle of the box, and its `<span>` is there even when it's empty.
 *
 * @category Components/Feedback/Placeholder
 */
export default function PlaceholderAnatomy() {
	return (
		<div class="_display:flex _justify-content:center _max-width:[100%]">
			<div
				inert
				class="_position:relative _width:[24rem] _max-width:[100%] _padding-inline:[2.5rem] _padding-top:[2.5rem] _font-size:[1rem] _line-height:[1.5] _color:text"
			>
				<IPlaceholder label="Hero image" class="_min-height:[8rem]" />
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[6.5rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[1.25rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[0] _inset-inline-start:[0] _width:full _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[0] _height:[4.375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
