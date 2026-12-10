import "virtual:styleframe.css";
import IButton from "../styled/IButton.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The lines from above end where the label's line starts, `1.25rem + 11px` below the
// numbers, past the button's border and padding. A bracket value can't hold a `+`, so it's summed.
/**
 * The parts of a large button with an icon before and after its label. The spinner, after the
 * trailing icon, shows only while the button is loading, so it isn't drawn here.
 *
 * 1. **Root** — The `<button>`, or the `<a>` when the button has an `href`.
 * 2. **Leading** — An icon before the label, hidden from assistive technologies.
 * 3. **Label** — The text that names the button.
 * 4. **Trailing** — An icon after the label, hidden from assistive technologies. An icon-only button has none.
 * 5. **Focus ring** — The outline the root draws when it has keyboard focus.
 *
 * @category Components/Actions/Button
 */
export default function ButtonAnatomy() {
	return (
		<div
			inert
			class="_position:relative _display:flex _padding-y:[3rem] _padding-x:[2.5rem] _font-size:md"
		>
			<IButton size="lg" color="primary" label="New project">
				{{
					leading: () => (
						<svg
							viewBox="0 0 24 24"
							width="1em"
							height="1em"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M5 12h14" />
							<path d="M12 5v14" />
						</svg>
					),
					trailing: () => (
						<svg
							viewBox="0 0 24 24"
							width="1em"
							height="1em"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="m6 9 6 6 6-6" />
						</svg>
					),
				}}
			</IButton>
			{/* The focus ring, drawn around the root as `useButtonRecipe.ts:170-175` draws it on
			    `:focus-visible`: 2px solid `@color.focus`, 2px outside the border. */}
			<span
				aria-hidden="true"
				class="_position:absolute _top:[3rem] _right:[2.5rem] _bottom:[3rem] _left:[2.5rem] _border-radius:md _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
			/>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[50%] _left:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.5rem] _left:[4.0625rem] _margin-left:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[1.9375rem] _border-width:[0] _border-left-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[0.5rem] _left:[50%] _margin-left:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[0] _height:[1.9375rem] _border-width:[0] _border-left-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[0.5rem] _right:[4.0625rem] _margin-right:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[0] _height:[1.9375rem] _border-width:[0] _border-left-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _bottom:[0.5rem] _left:[50%] _margin-left:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[calc(1.25rem_-_3px)] _border-width:[0] _border-left-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
			</span>
		</div>
	);
}
