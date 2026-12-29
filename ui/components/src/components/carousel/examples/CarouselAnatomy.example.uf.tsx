import "virtual:styleframe.css";
import ICarousel from "../styled/ICarousel.uf.tsx";
import { english } from "./rooms";

import "./CarouselAnatomy.css";

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`.
//
// Nothing in an `inert` stage can take focus, so the focus ring is drawn as `useCarouselRecipe.ts` draws
// it on `:focus-visible`: 2px solid `@color.focus`, 2px outside the button. Dashed outlines show the edges
// of the list and, 8px out, of the root, which have none of their own.
//
// The markers are measured from the `lg` size: 2.75rem for the header, 0.75rem to the list, and 0.25rem of
// padding around a slide 8rem tall. Along the header, a button is 2.75rem wide, with 0.5rem between them.
/**
 * The parts of a large Carousel, on its first slide.
 *
 * 1. **Heading** — A visible title, from the `heading` slot. Point `ariaLabelledby` at it, and it names the Carousel. The `header` holds it and the `controls`.
 * 2. **Count** — Which slides are in view, and how many there are, in the page's language. The `controls` hold it and the two buttons, and they go once every slide fits.
 * 3. **Previous button** — Goes back one slide, or as many as fit. On the first slide it has `aria-disabled` and a dashed edge, and it keeps focus.
 * 4. **Next button** — Goes on one slide, or as many as fit, and stops at the last.
 * 5. **Focus ring** — Outside the button. The list has the same one, and it takes the arrow keys, `Home` and `End`.
 * 6. **List** — A native list that scrolls sideways and stops at a slide. The browser does that, so a swipe works before any script.
 * 7. **Slide** — One list item, drawn by the `slide` slot. `--carousel--slide--width` sets how wide it is.
 * 8. **Next slide's edge** — Shows that there's more to see, since a slide is narrower than the list.
 * 9. **Root** — Holds every part, and takes your class and attributes. It's a group with a name.
 *
 * @requires interactivity
 * @category Components/Data Display/Carousel
 */
export default function CarouselAnatomy() {
	return (
		<div
			inert
			class="_box-sizing:[border-box] _width:[27rem] _max-width:[100%] _padding-top:[2.25rem] _padding-bottom:[2.75rem] _padding-x:[2.25rem] _font-size:md"
		>
			<div class="_position:relative">
				<ICarousel
					ariaLabelledby="anatomy"
					size="lg"
					class="carousel-anatomy"
					slides={english.slides}
				>
					{{
						heading: () => (
							<h2 id="anatomy" class="_margin:[0] _font-size:md">
								Flat
							</h2>
						),
						slide: (scope) => (
							<span class="_box-sizing:[border-box] _display:flex _align-items:center _justify-content:center _height:[8rem] _border-width:[1px] _border-style:solid _border-color:text-weak _border-radius:md">
								{scope.slide.label}
							</span>
						),
					}}
				</ICarousel>
				<span
					aria-hidden="true"
					class="_position:absolute _top:[-0.5rem] _bottom:[-0.5rem] _inset-inline-start:[-0.5rem] _inset-inline-end:[-0.5rem] _outline-width:[1px] _outline-style:dashed _outline-color:text"
				/>
				<span
					aria-hidden="true"
					class="_position:absolute _top:[3.5rem] _bottom:[0] _inset-inline-start:[0] _inset-inline-end:[0] _outline-width:[1px] _outline-style:dashed _outline-color:text"
				/>
				<span
					aria-hidden="true"
					class="_position:absolute _top:[0] _inset-inline-end:[0] _width:[2.75rem] _height:[2.75rem] _border-radius:md _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[-2rem] _inset-inline-start:[1.25rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[0] _height:[1.375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[-2rem] _inset-inline-end:[7.75rem] _margin-inline-end:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[-2rem] _inset-inline-end:[4.625rem] _margin-inline-end:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[1.125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[-2rem] _inset-inline-end:[1.375rem] _margin-inline-end:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_width:[0] _height:[1.125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[1.375rem] _margin-top:[-0.625rem] _inset-inline-end:[-2rem] _width:[1.75rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[5rem] _margin-top:[-0.625rem] _inset-inline-start:[-2rem] _width:[2rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _top:[9.5rem] _margin-top:[-0.625rem] _inset-inline-start:[-2rem] _width:[3rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						7
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="8"
					class="_position:absolute _top:[7.75rem] _margin-top:[-0.625rem] _inset-inline-end:[-2rem] _width:[2.5rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						8
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="9"
					class="_position:absolute _bottom:[-2.5rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						9
					</span>
				</span>
			</div>
		</div>
	);
}
