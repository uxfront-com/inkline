import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICard from "../styled/ICard.uf.tsx";

/** A picture of the project, which only illustrates the heading, so its `alt` is empty. */
const ART =
	"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%2090%22%3E%3Crect%20width%3D%22160%22%20height%3D%2290%22%20fill%3D%22oklch(90%25%200.05%20275)%22%2F%3E%3Ccircle%20cx%3D%22116%22%20cy%3D%2238%22%20r%3D%2224%22%20fill%3D%22oklch(72%25%200.12%20275)%22%2F%3E%3Cpath%20d%3D%22M0%2090%20L52%2044%20L88%2072%20L110%2058%20L160%2090%20Z%22%20fill%3D%22oklch(55%25%200.14%20275)%22%2F%3E%3C%2Fsvg%3E";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The card is 15rem wide, and the outline its link draws when it has focus is drawn
// with classes, since nothing in an `inert` stage can take focus.
//
// Each part's marker sits in a box around the part's content, at its end, and its line runs across
// the card's padding and border to a dot past the focus ring. The media clips what's in it, so its
// marker sits on the stage, halfway down the media's 16 / 9 box. The header and the link get no
// marker: the header only lays out its parts, and the heading's line covers the link.
/**
 * The parts of a card that's a link, with every part, as it looks when its link has focus.
 *
 * 1. **Container** — The root, an `<article>` by default, with a border and rounded corners. It's the box the link stretches over.
 * 2. **Media** — Optional. An image shown at the top, edge to edge, while it comes after the heading in the DOM.
 * 3. **Eyebrow** — Optional. A short line shown above the heading, like a category, which screen readers read after it.
 * 4. **Heading** — Always there, at the level that fits the page. With `href`, it holds the card's one link, stretched over the whole card.
 * 5. **Body** — Optional. A sentence or two and some details. It takes the spare height, so actions line up in a row of cards.
 * 6. **Actions** — Optional. Buttons that act on the card, like Save, above the stretched link, so pressing one runs it.
 * 7. **Footer** — Optional. A last line of details, like who made it or when.
 * 8. **Focus ring** — Drawn around the whole card, outside its border, while its link has keyboard focus.
 *
 * @category Components/Layout/Card
 */
export default function CardAnatomy() {
	return (
		<div inert class="_display:flex _justify-content:center _padding-inline:[2.5rem]">
			<div class="_position:relative _display:flex _width:[15rem] _padding-y:[2rem] _font-size:md">
				<ICard
					heading="Analytical Engine"
					href="#analytical-engine"
					class="_flex-grow:[1] _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
				>
					{{
						media: () => <img src={ART} alt="" width="160" height="90" />,
						eyebrow: () => (
							<span class="_position:relative _display:block">
								Project
								<span
									aria-hidden="true"
									data-anatomy="3"
									class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-start:[100%] _display:flex _align-items:center"
								>
									<span class="_width:[2.0625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										3
									</span>
								</span>
							</span>
						),
						headingContent: () => (
							<span class="_position:relative _display:block">
								Analytical Engine
								<span
									aria-hidden="true"
									data-anatomy="4"
									class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-start:[100%] _display:flex _align-items:center"
								>
									<span class="_width:[2.0625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										4
									</span>
								</span>
							</span>
						),
						default: () => (
							<div class="_position:relative">
								<p>A general-purpose mechanical computer.</p>
								<span
									aria-hidden="true"
									data-anatomy="5"
									class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-start:[100%] _display:flex _align-items:center"
								>
									<span class="_width:[2.0625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										5
									</span>
								</span>
							</div>
						),
						actions: () => (
							<div class="_position:relative _display:flex _flex-grow:[1]">
								<IButton size="sm" variant="outline" label="Save" />
								<span
									aria-hidden="true"
									data-anatomy="6"
									class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-start:[100%] _display:flex _align-items:center"
								>
									<span class="_width:[2.0625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										6
									</span>
								</span>
							</div>
						),
						footer: () => (
							<span class="_position:relative _display:block">
								By Charles Babbage
								<span
									aria-hidden="true"
									data-anatomy="7"
									class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-start:[100%] _display:flex _align-items:center"
								>
									<span class="_width:[2.0625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										7
									</span>
								</span>
							</span>
						),
					}}
				</ICard>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-end:[100%] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[6.22rem] _margin-top:[-0.625rem] _inset-inline-start:[100%] _display:flex _align-items:center"
				>
					<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="8"
					class="_position:absolute _bottom:[0] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[0.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						8
					</span>
				</span>
			</div>
		</div>
	);
}
