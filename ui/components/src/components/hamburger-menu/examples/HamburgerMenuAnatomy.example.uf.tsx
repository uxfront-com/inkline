import "virtual:styleframe.css";
import IHamburgerMenu from "../styled/IHamburgerMenu.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The bars start `0.625rem` into the button, the padding of `lg`, and are 26px wide, so
// their middle is 13px further in. The word starts `0.5rem` after them.
/**
 * The parts of a large hamburger menu with its word beside the bars.
 *
 * 1. **Root** — The `<button>`. It has no edge of its own, so the dashed line is only in this diagram.
 * 2. **Bars** — Three plain lines, hidden from assistive technologies. They turn into an X while it's open.
 * 3. **Label** — Optional. The word "Menu", which is also the button's name.
 * 4. **Focus ring** — The outline the root draws when it has keyboard focus.
 *
 * @category Components/Navigation/HamburgerMenu
 */
export default function HamburgerMenuAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div
				inert
				class="_position:relative _display:flex _padding-y:[3rem] _padding-x:[2.5rem] _font-size:md"
			>
				<IHamburgerMenu size="lg" showLabel={true} />
				<span
					aria-hidden="true"
					class="_position:absolute _top:[3rem] _inset-inline-end:[2.5rem] _bottom:[3rem] _inset-inline-start:[2.5rem] _outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[-1px]"
				/>
				{/* The focus ring, drawn around the root as `useHamburgerMenuRecipe.ts` draws it on
				    `:focus-visible`: 2px solid `@color.primary`, 2px outside the button. */}
				<span
					aria-hidden="true"
					class="_position:absolute _top:[3rem] _inset-inline-end:[2.5rem] _bottom:[3rem] _inset-inline-start:[2.5rem] _border-radius:sm _outline-width:[2px] _outline-style:solid _outline-color:primary _outline-offset:[2px]"
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[50%] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[0.5rem] _inset-inline-start:[calc(3.125rem_-_-13px)] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[0] _height:[1.875rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[0.5rem] _inset-inline-end:[4.25rem] _margin-inline-end:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[1.875rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[calc(1.25rem_-_3px)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
				</span>
			</div>
		</div>
	);
}
