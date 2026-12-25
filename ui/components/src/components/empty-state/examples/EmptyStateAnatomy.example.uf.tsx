import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IEmptyState from "../styled/IEmptyState.uf.tsx";
import { PICTURES } from "./pictures";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The numbers stand at the stage's two edges, outside the empty state, whose dashed
// outline is only here. A marker in a slot sets no `top`, so it stays level with its part however the
// text wraps, and its line runs from the edge to about where the part starts, half the stage less half
// the part. The heading has no slot, so its two markers and its focus ring are in the text's, and go
// up from there.
/**
 * The parts of an empty state, with all of them. The dashed outline is only in the diagram.
 *
 * 1. **Container** — What holds it all, centered. It has no border, no background and no role.
 * 2. **Picture** — Optional. An icon or an illustration, hidden from assistive technologies.
 * 3. **Heading** — What's missing, like "No projects yet". It's a paragraph until you give it a level.
 * 4. **Text** — Optional. Why there's nothing, and what people can do about it.
 * 5. **Actions** — Optional. Buttons and links, like "Add project".
 * 6. **Focus ring** — The outline around the heading, once the page has moved focus there from the keyboard.
 *
 * @category Components/Feedback/Empty State
 */
export default function EmptyStateAnatomy() {
	return (
		<div
			inert
			class="_position:relative _box-sizing:[border-box] _width:[26rem] _max-width:[100%] _margin-inline:[auto] _padding-inline:[2.25rem] _padding-block:[0.5rem] _font-size:md"
		>
			<IEmptyState
				size="lg"
				heading="No projects yet"
				class="_outline-width:[1px] _outline-style:dashed _outline-color:text-weak"
			>
				{{
					media: () => (
						<>
							<span
								aria-hidden="true"
								data-anatomy="2"
								class="_position:absolute _margin-top:[1.625rem] _inset-inline-end:[0] _width:[calc(50%_-_2.5rem)] _display:flex _align-items:center"
							>
								<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									2
								</span>
							</span>
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d={PICTURES.folder} />
							</svg>
						</>
					),
					default: () => (
						<>
							{/* The focus ring, drawn over the heading as `useEmptyStateRecipe` draws it on
 `:focus-visible`: 2px solid `@color.focus`, 2px outside it, and as wide as the text. */}
							<span
								aria-hidden="true"
								class="_display:block _font-size:lg _height:[1.35em] _margin-top:[calc(-1.35em_-_0.25rem)] _margin-bottom:[0.25rem] _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
							/>
							<span
								aria-hidden="true"
								data-anatomy="6"
								class="_position:absolute _margin-top:[-1.75rem] _inset-inline-start:[0] _width:[calc(50%_-_5.25em)] _display:flex _align-items:center"
							>
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									6
								</span>
								<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
							</span>
							<span
								aria-hidden="true"
								data-anatomy="3"
								class="_position:absolute _margin-top:[-1.75rem] _inset-inline-end:[0] _width:[calc(50%_-_4.75em)] _display:flex _align-items:center"
							>
								<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									3
								</span>
							</span>
							<span
								aria-hidden="true"
								data-anatomy="4"
								class="_position:absolute _margin-top:[0.125em] _inset-inline-end:[0] _width:[calc(50%_-_4.5em)] _display:flex _align-items:center"
							>
								<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									4
								</span>
							</span>
							<span class="_display:block _max-width:[10em]">Projects hold your team's work.</span>
						</>
					),
					actions: () => (
						<>
							<span
								aria-hidden="true"
								data-anatomy="5"
								class="_position:absolute _inset-inline-end:[0] _width:[calc(50%_-_4em)] _display:flex _align-items:center"
							>
								<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									5
								</span>
							</span>
							<IButton size="lg" color="primary" label="Add project" />
						</>
					),
				}}
			</IEmptyState>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[1.5rem] _inset-inline-start:[0] _width:[2.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
