import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IAccordion from "../styled/IAccordion.uf.tsx";
import IAccordionItem from "../styled/IAccordionItem.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The accordion is `lg`, whose header is one line of the stage's text and 1rem above
// and below it, inside a 1px border, so the markers are placed by that line in `em`. They sit on the
// stage, since the accordion clips what's in it.
//
// Nothing in an `inert` stage can take focus, so the header's outline, from the item recipe's
// `&:focus-visible`, is drawn over it with classes. The body gets no marker of its own: it's the
// content's padding, and the content only clips it while its height moves.
/**
 * The parts of an accordion, with its first section open and that section's header as it looks with
 * keyboard focus.
 *
 * 1. **Container** — The root, a `<div>` with no role. On `solid`, it has a background, a border and rounded corners.
 * 2. **Header** — A `<summary>`, the first child of each section's `<details>`. All of it opens and closes the section.
 * 3. **Heading** — A real heading that says what the section holds, at the level that fits the page. It wraps when it's long.
 * 4. **Icon** — Points down while the section is closed, and up while it's open. It's hidden from screen readers.
 * 5. **Content** — What the section holds. While it's closed, it's hidden from focus and from screen readers too.
 * 6. **Focus ring** — Drawn just inside the header's edge while it has keyboard focus, so nothing covers it.
 *
 * @category Components/Navigation/Accordion
 */
export default function AccordionAnatomy() {
	const open = ref(true);

	return (
		<div
			inert
			class="_display:flex _justify-content:center _width:[100%] _box-sizing:[border-box] _padding-inline:[2.25rem]"
		>
			<div class="_position:relative _width:[100%] _max-width:[17rem] _margin-block:[2.75rem] _font-size:lg _line-height:normal">
				<IAccordion size="lg">
					<IAccordionItem heading="Delivery" v-model:open={open.value}>
						Two to four working days. We'll email you a link to follow it.
					</IAccordionItem>
					<IAccordionItem heading="Returns">Within 30 days.</IAccordionItem>
				</IAccordion>
				<span
					aria-hidden="true"
					class="_position:absolute _top:[1px] _inset-inline-start:[1px] _inset-inline-end:[1px] _box-sizing:[content-box] _height:[1.5em] _padding-block:[1rem] _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[-2px]"
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[100%] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[0.75em] _margin-top:[0.4375rem] _inset-inline-end:[100%] _margin-inline-end:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[1.625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _bottom:[100%] _inset-inline-start:[4.5rem] _margin-bottom:[-1.25rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[2.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[0.75em] _margin-top:[0.4375rem] _inset-inline-start:[100%] _margin-inline-start:[-1.3125rem] _display:flex _align-items:center"
				>
					<span class="_width:[2.3125rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[1.5em] _margin-top:[2.875rem] _inset-inline-end:[100%] _margin-inline-end:[-1.125rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
					<span class="_width:[2.125rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _bottom:[100%] _inset-inline-start:[70%] _margin-bottom:[-2px] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
					<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
