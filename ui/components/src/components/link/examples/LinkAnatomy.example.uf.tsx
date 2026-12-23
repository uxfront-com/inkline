import "virtual:styleframe.css";
import ILink from "../styled/ILink.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The link stays on one line, so its parts keep their places. Markers 2 to 5 sit in a row
// above it that repeats its widths, with the label and the new-tab words written in it in a transparent
// color, so each number lands over its part whatever the font. Their lines end on the parts, 0.25em into
// the link. Markers 1 and 6 hang below, from the dashed line and from the ring.
// The stage is `ltr`, since its English text reads left to right on any page, and in a right-to-left
// one the browser would reorder the words under their markers.
/**
 * The parts of a `standalone` link that opens in a new tab, with both icons and its focus ring.
 *
 * 1. **Container** — The root, an `<a>`. It holds the parts and draws the underline.
 * 2. **Leading icon** — Optional. An icon before the label, hidden from assistive technologies.
 * 3. **Label** — The text, which says where the link goes.
 * 4. **Trailing icon** — Optional. An icon after the label, hidden too.
 * 5. **New-tab words** — The words "(opens in new tab)", on a link that opens one.
 * 6. **Focus ring** — An outline around the link when it has keyboard focus, drawn outside it so nothing moves.
 *
 * @category Components/Navigation/Link
 */
export default function LinkAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div inert dir="ltr" class="_display:flex _padding-y:[3.5rem] _padding-x:[1rem]">
				<span class="_position:relative _display:inline-flex _font-size:[1rem] _line-height:[1.5] _white-space:nowrap">
					<ILink variant="standalone" label="Tax rates" href="#tax-rates" target="_blank">
						{{
							leading: () => (
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
								>
									<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
									<path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
									<path d="M12 17.5v-11" />
								</svg>
							),
							trailing: () => (
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
								>
									<path d="M7 7h10v10" />
									<path d="M7 17 17 7" />
								</svg>
							),
						}}
					</ILink>
					{/* The container has no edge of its own, so this dashed line stands for it. */}
					<span
						aria-hidden="true"
						class="_position:absolute _inset:[0] _outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[8px]"
					/>
					{/* The focus ring, drawn as `useLinkRecipe.ts` draws it on `:focus-visible`: 2px solid
					    `@color.focus`, 2px outside the link. */}
					<span
						aria-hidden="true"
						class="_position:absolute _inset:[0] _border-radius:[0.125rem] _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
					/>
					<span
						aria-hidden="true"
						class="_position:absolute _bottom:[calc(100%_-_0.25em)] _inset-inline-start:[0] _display:flex _align-items:[flex-start]"
					>
						<span
							aria-hidden="true"
							data-anatomy="2"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0] _width:[1em] _margin-inline-end:[0.25em]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								2
							</span>
							<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						</span>
						<span
							aria-hidden="true"
							data-anatomy="3"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								3
							</span>
							<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
							<span class="_height:[0] _color:[transparent]">Tax rates</span>
						</span>
						<span
							aria-hidden="true"
							data-anatomy="4"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0] _width:[1em] _margin-inline-start:[0.25em]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								4
							</span>
							<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						</span>
						<span
							aria-hidden="true"
							data-anatomy="5"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0] _margin-inline-start:[0.25em]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								5
							</span>
							<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
							<span class="_height:[0] _color:[transparent]">(opens in new tab)</span>
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="1"
						class="_position:absolute _top:[calc(100%_-_-8px)] _inset-inline-start:[25%] _display:flex _flex-direction:column _align-items:center"
					>
						<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							1
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="6"
						class="_position:absolute _top:[calc(100%_-_-4px)] _inset-inline-start:[75%] _display:flex _flex-direction:column _align-items:center"
					>
						<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							6
						</span>
					</span>
				</span>
			</div>
		</div>
	);
}
