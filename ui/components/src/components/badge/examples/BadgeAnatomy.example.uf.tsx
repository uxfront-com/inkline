import "virtual:styleframe.css";
import "./BadgeAnatomy.css";
import IBadge from "../styled/IBadge.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The badge is enlarged by `BadgeAnatomy.css`: 3rem tall, with 1rem from its edge to the
// icon, a 1.25rem font and icon, and a 1rem gap after the icon. Markers 2 and 3 sit in a row above it
// that repeats the badge's widths, with the label's text written in it in a transparent color, so each
// number lands over its part whatever the font. The label's marker is wider than its text, so negative
// margins keep it from widening its column. The hidden text can't be seen, so it's drawn under the
// badge, in a dashed outline.
/**
 * The parts of a large badge that's a count with a leading icon, and the hidden text screen readers
 * read in place of its label, drawn under it in a dashed outline.
 *
 * 1. **Container** — The root, a `<span>`. It draws the background and the border, and holds the parts.
 * 2. **Leading icon** — Optional. An icon before the text, hidden from assistive technologies.
 * 3. **Label** — The text people see, like "New" or "3".
 * 4. **Hidden text** — Optional. What screen readers read in place of the label, like "3 unread messages".
 *
 * @category Components/Feedback/Badge
 */
export default function BadgeAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div
				inert
				class="_display:flex _flex-direction:column _align-items:center _gap:[1rem] _padding-top:[3rem] _padding-bottom:[1rem] _padding-x:[2.5rem]"
			>
				<span class="_position:relative _display:inline-flex">
					<IBadge
						class="badge-anatomy"
						color="primary"
						variant="subtle"
						label="3"
						accessibleLabel="3 unread messages"
					>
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
									<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
									<rect x="2" y="4" width="20" height="16" rx="2" />
								</svg>
							),
						}}
					</IBadge>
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
						class="_position:absolute _top:[-2.5rem] _inset-inline-start:[0] _display:flex _align-items:[flex-start] _padding-inline-start:[1rem] _font-size:[1.25rem] _font-weight:medium _line-height:[1]"
					>
						<span
							aria-hidden="true"
							data-anatomy="2"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0] _width:[1.25rem] _margin-inline-end:[1rem]"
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
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums _margin-inline-start:[-0.625rem] _margin-inline-end:[-0.625rem]">
								3
							</span>
							<span class="_width:[0] _height:[2.1875rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
							<span class="_color:[transparent] _white-space:nowrap">3</span>
						</span>
					</span>
				</span>
				<span class="_position:relative _padding-y:[0.125rem] _padding-x:[0.5rem] _border-width:[1px] _border-style:dashed _border-color:text-weak _border-radius:md _font-size:sm _white-space:nowrap">
					3 unread messages
					<span
						aria-hidden="true"
						data-anatomy="4"
						class="_position:absolute _top:[50%] _inset-inline-end:[100%] _margin-top:[-0.625rem] _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							4
						</span>
						<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					</span>
				</span>
			</div>
		</div>
	);
}
