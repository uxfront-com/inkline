import "virtual:styleframe.css";
import "./TagAnatomy.css";
import ITag from "../styled/ITag.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The tag is `xl`, enlarged by `TagAnatomy.css`: 3rem tall, with 0.75rem of padding, a
// 1.25rem font and icon, and a 0.5rem gap after the icon. The markers sit in a box exactly the tag's size.
// Markers 2 to 4 sit in a row above it that repeats the tag's widths, with the label's text written
// in it in a transparent color, so each number lands over its part whatever the font. Their lines end
// on the icon, on the label's text and on the remove button's icon, measured from the tag's top.
/**
 * The parts of a large tag that's a removable link, with a leading icon and its focus ring.
 *
 * 1. **Container** — The root, a `<span>`. It draws the background and holds the parts.
 * 2. **Leading icon** — Optional. An icon before the label, hidden from assistive technologies.
 * 3. **Label** — The text. It holds the link when the tag is one.
 * 4. **Remove button** — Optional. A `<button>` after the label, named after it, like "Remove Bug".
 * 5. **Focus ring** — An outline around the whole tag when its link has focus, drawn outside it so nothing moves.
 *
 * @category Components/Data Display/Tag
 */
export default function TagAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div inert class="_display:flex _padding-y:[3rem] _padding-x:[3rem]">
				<span class="_position:relative _display:inline-flex">
					<ITag class="tag-anatomy" size="xl" label="Bug" href="#labels-bug" removable={true}>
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
									<path d="m8 2 1.88 1.88" />
									<path d="M14.12 3.88 16 2" />
									<path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" />
									<path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6" />
									<path d="M12 20v-9" />
									<path d="M6.53 9C4.6 8.8 3 7.1 3 5" />
									<path d="M6 13H2" />
									<path d="M3 21c0-2.1 1.7-3.9 3.8-4" />
									<path d="M20.97 5c0 2.1-1.6 3.8-3.5 4" />
									<path d="M22 13h-4" />
									<path d="M17.2 17c2.1.1 3.8 1.9 3.8 4" />
								</svg>
							),
						}}
					</ITag>
					{/* The focus ring, drawn around the tag as `useTagRecipe.ts` draws the link's on
					    `:focus-visible`: 2px solid `@color.focus`, 2px outside the tag. */}
					<span
						aria-hidden="true"
						class="_position:absolute _inset:[0] _border-radius:[0.25rem] _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
					/>
					<span
						aria-hidden="true"
						data-anatomy="1"
						class="_position:absolute _top:[50%] _inset-inline-end:[100%] _margin-top:[-0.625rem] _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							1
						</span>
						<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						class="_position:absolute _top:[-2.5rem] _inset-inline-start:[0] _display:flex _align-items:[flex-start] _padding-inline-start:[0.75rem] _font-size:[1.25rem] _line-height:[1.25]"
					>
						<span
							aria-hidden="true"
							data-anatomy="2"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0] _width:[1.25rem] _margin-inline-end:[0.5rem]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								2
							</span>
							<span class="_width:[0] _height:[2.125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						</span>
						<span
							aria-hidden="true"
							data-anatomy="3"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								3
							</span>
							<span class="_width:[0] _height:[1.9688rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
							<span class="_color:[transparent] _white-space:nowrap">Bug</span>
						</span>
						<span
							aria-hidden="true"
							data-anatomy="4"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0] _width:[3rem]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								4
							</span>
							<span class="_width:[0] _height:[2.2813rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="5"
						class="_position:absolute _top:[100%] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
					>
						<span class="_width:[0] _height:[calc(0.75rem_-_-4px)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							5
						</span>
					</span>
				</span>
			</div>
		</div>
	);
}
