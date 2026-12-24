import "virtual:styleframe.css";
import ISkeleton from "../styled/ISkeleton.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The root has nothing to see around its lines, so a dashed outline 8px out shows it. A
// line is 2.25rem tall, below 1rem of padding, so the middle of the first one is 2.125rem down.
/**
 * The parts of a text skeleton with three lines.
 *
 * 1. **Root** — A `<span>` that's hidden from assistive technologies. A circle and a block have nothing else, and the root is what's drawn.
 * 2. **Line** — One line of text, as tall as a real one. The bar is painted over it, and takes no room.
 *
 * @category Components/Feedback/Skeleton
 */
export default function SkeletonAnatomy() {
	return (
		<div class="_display:flex _justify-content:center _max-width:[100%]">
			<div
				inert
				class="_position:relative _width:[24rem] _max-width:[100%] _padding-inline:[2.5rem] _padding-block:[1rem] _font-size:[1.5rem] _line-height:[1.5] _color:text"
			>
				<ISkeleton
					lines={3}
					class="_outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[0.5rem]"
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-start:[0] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[1.125rem] _margin-top:[0.375rem] _inset-inline-end:[0] _display:flex _flex-direction:[row-reverse] _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[1.25rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
