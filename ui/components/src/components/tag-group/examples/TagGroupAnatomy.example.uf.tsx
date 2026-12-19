import "virtual:styleframe.css";
import "./TagGroupAnatomy.css";
import ITagGroup from "../styled/ITagGroup.uf.tsx";

const labels = [
	{ value: "bug", label: "Bug" },
	{ value: "docs", label: "Docs" },
	{ value: "accessibility", label: "Accessibility" },
	{ value: "good-first-issue", label: "Good first issue" },
];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. Both groups are `lg`, so each tag is 1.75rem tall, with 0.5rem of padding before a
// 0.875rem label and a remove button as wide as the tag is tall. `TagGroupAnatomy.css` widens the gap
// to 0.75rem, and a dashed line 0.5rem out marks the list's and the empty state's edges. The removable group sits in a column narrow enough to wrap it onto more rows. Marker 3
// sits in a row above it that repeats the first tag's width, with its label written in a transparent
// color, so the number lands over the gap whatever the font.
/**
 * The parts of a group of removable labels that wraps onto more rows, beside an empty one.
 *
 * 1. **List** — A `<ul>` named by `label` or `ariaLabelledby`, which wraps its tags onto as many rows as they need.
 * 2. **Item** — An `<li>` per tag, which holds the Tag.
 * 3. **Gap** — The space between tags, and between rows, which is wider on a touch screen.
 * 4. **Empty state** — What the group says in place of the list when it has no tags, as tall as a tag.
 *
 * @category Components/Data Display/Tag Group
 */
export default function TagGroupAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div
				inert
				class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _justify-content:center _gap:[3rem] _padding-y:[3.5rem] _padding-x:[3rem]"
			>
				<div class="_position:relative _width:[13rem]">
					<ITagGroup
						class="tag-group-anatomy"
						size="lg"
						label="Labels"
						tags={labels}
						removable={true}
					/>
					<span
						aria-hidden="true"
						class="_position:absolute _inset:[-0.5rem] _border-width:[1px] _border-style:dashed _border-color:text _border-radius:[0.25rem]"
					/>
					<span
						aria-hidden="true"
						data-anatomy="1"
						class="_position:absolute _top:[0] _inset-inline-end:[100%] _margin-top:[0.25rem] _margin-inline-end:[0.5rem] _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							1
						</span>
						<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						data-anatomy="2"
						class="_position:absolute _top:[-2.75rem] _inset-inline-start:[0.25rem] _display:flex _flex-direction:column _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							2
						</span>
						<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						class="_position:absolute _top:[-2.75rem] _inset-inline-start:[0] _display:flex _align-items:[flex-start] _font-size:[0.875rem] _line-height:[1.25]"
					>
						<span class="_flex-shrink:[0] _padding-inline-start:[0.5rem] _padding-inline-end:[1.75rem] _color:[transparent] _white-space:nowrap">
							Bug
						</span>
						<span
							aria-hidden="true"
							data-anatomy="3"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0] _width:[0.75rem]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								3
							</span>
							<span class="_width:[0] _height:[2.375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						</span>
					</span>
				</div>
				<div class="_position:relative _width:[13rem]">
					<ITagGroup class="tag-group-anatomy" size="lg" label="Labels" tags={[]} />
					<span
						aria-hidden="true"
						class="_position:absolute _inset:[-0.5rem] _border-width:[1px] _border-style:dashed _border-color:text _border-radius:[0.25rem]"
					/>
					<span
						aria-hidden="true"
						data-anatomy="4"
						class="_position:absolute _top:[50%] _inset-inline-end:[100%] _margin-top:[-0.625rem] _margin-inline-end:[0.5rem] _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							4
						</span>
						<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					</span>
				</div>
			</div>
		</div>
	);
}
