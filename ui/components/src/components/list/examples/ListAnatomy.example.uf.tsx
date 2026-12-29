import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import IList from "../styled/IList.uf.tsx";
import { ICONS } from "./icons";

// Short words, which stay whole beside every other part on a small phone.
const ROWS = [
	{
		id: "ada",
		label: "Ada Lovelace",
		description: "Analyst",
		meta: "Owner",
		href: "#ada",
		initials: "AL",
	},
	{
		id: "alan",
		label: "Alan Turing",
		description: "Logician",
		meta: "Member",
		href: "#alan",
		initials: "AT",
	},
];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. A marker sits in one of its row's slots, and the row is what it's placed against. The
// ones over the first row and under the second have a line that ends on their part, half a part's height
// from the row's middle, or on the text's first or last line, which is a row's padding from its edge.
// The ones beside the rows end on the bar, on the row and on the dashed outline.
/**
 * The parts of a list, with every part of a row. The first row is the current one, and the second looks
 * as it does when its link has focus. The dashed outline is only in the diagram.
 *
 * 1. **List** — What holds the rows, a `<ul>` or an `<ol>`. It has no border and no background.
 * 2. **Row** — One thing, like a person, a message or a file.
 * 3. **Picture** — Optional. A face, an icon or a small image.
 * 4. **Label** — What the row is about. It's a link or a button when the row can be pressed, and that one stretches over the row.
 * 5. **Description** — Optional. A line or two under the label.
 * 6. **Detail** — Optional. Something short at the end, like a time or a role.
 * 7. **Actions** — Optional. One or two buttons that act on the row, above the stretched link.
 * 8. **Bar** — Marks the row people are on.
 * 9. **Focus ring** — Drawn around the whole row, inside its edge, while its link has keyboard focus.
 *
 * @category Components/Data Display/List
 */
export default function ListAnatomy() {
	return (
		<div
			inert
			class="_box-sizing:[border-box] _width:[30rem] _max-width:[100%] _margin-inline:[auto] _padding-inline:[2.5rem] _padding-block:[2.25rem]"
		>
			<IList
				items={ROWS}
				label="Members"
				current="ada"
				class="_outline-width:[1px] _outline-style:dashed _outline-color:text-weak _outline-offset:[0.5rem]"
			>
				{{
					media: ({ item }) => (
						<>
							<IAvatar initials={item.initials} />
							{item.id === "ada" ? (
								<span
									aria-hidden="true"
									data-anatomy="3"
									class="_position:absolute _top:[-2rem] _width:[1.25rem] _height:[calc(50%_-_-0.75rem)] _margin-inline-start:[0.625rem] _display:flex _flex-direction:column _align-items:center"
								>
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										3
									</span>
									<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								</span>
							) : null}
						</>
					),
					labelContent: ({ item }) => (
						<>
							{item.id === "ada" ? (
								<span
									aria-hidden="true"
									data-anatomy="4"
									class="_position:absolute _top:[-2rem] _width:[1.25rem] _height:[2.875rem] _margin-inline-start:[1rem] _display:flex _flex-direction:column _align-items:center"
								>
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										4
									</span>
									<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								</span>
							) : null}
							{item.label}
						</>
					),
					description: ({ item }) => (
						<>
							{item.id === "alan" ? (
								<span
									aria-hidden="true"
									data-anatomy="5"
									class="_position:absolute _bottom:[-2rem] _width:[1.25rem] _height:[2.875rem] _margin-inline-start:[1rem] _display:flex _flex-direction:column _align-items:center"
								>
									<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										5
									</span>
								</span>
							) : null}
							{item.description}
						</>
					),
					meta: ({ item }) => (
						<>
							{item.id === "ada" ? (
								<>
									<span
										aria-hidden="true"
										data-anatomy="6"
										class="_position:absolute _top:[-2rem] _width:[1.25rem] _height:[calc(50%_-_-1.4375rem)] _margin-inline-start:[0.625rem] _display:flex _flex-direction:column _align-items:center"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											6
										</span>
										<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
									</span>
									<span
										aria-hidden="true"
										data-anatomy="7"
										class="_position:absolute _top:[-2rem] _width:[1.25rem] _height:[calc(50%_-_-1rem)] _inset-inline-end:[1.125rem] _display:flex _flex-direction:column _align-items:center"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											7
										</span>
										<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
									</span>
									<span
										aria-hidden="true"
										data-anatomy="8"
										class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-end:[100%] _width:[2.5rem] _display:flex _align-items:center"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											8
										</span>
										<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									</span>
									<span
										aria-hidden="true"
										data-anatomy="2"
										class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-start:[100%] _width:[2.5rem] _display:flex _align-items:center"
									>
										<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											2
										</span>
									</span>
								</>
							) : (
								<>
									{/* The focus ring, as `useListRecipe` draws it on `:focus-visible`: 2px solid, in the
									 focus color with some of the text's, 2px inside the row's edge. */}
									<span
										aria-hidden="true"
										class="_position:absolute _inset:[0] _border-radius:md _outline-width:[2px] _outline-style:solid _outline-color:[color-mix(in_srgb,var(--color--focus)_80%,currentColor)] _outline-offset:[-2px]"
									/>
									<span
										aria-hidden="true"
										data-anatomy="9"
										class="_position:absolute _bottom:[-2rem] _width:[1.25rem] _height:[2rem] _inset-inline-end:[1.125rem] _display:flex _flex-direction:column _align-items:center"
									>
										<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											9
										</span>
									</span>
									<span
										aria-hidden="true"
										data-anatomy="1"
										class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-end:[calc(100%_-_-0.5rem)] _width:[2rem] _display:flex _align-items:center"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											1
										</span>
										<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									</span>
								</>
							)}
							{item.meta}
						</>
					),
					actions: ({ item }) => (
						<IButton size="sm" variant="outline" iconOnly={true} label={`Message ${item.label}`}>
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
										<path d={ICONS.chat} />
									</svg>
								),
							}}
						</IButton>
					),
				}}
			</IList>
		</div>
	);
}
