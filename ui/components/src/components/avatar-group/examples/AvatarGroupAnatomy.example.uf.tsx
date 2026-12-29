import "virtual:styleframe.css";
import "./AvatarGroupAnatomy.css";
import IPopover from "../../popover/styled/IPopover.uf.tsx";
import IAvatarGroup from "../styled/IAvatarGroup.uf.tsx";
import { linked } from "./people";

const people = linked.slice(0, 5);
const SHOWN = 3;
const TOTAL = 12;

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. An open panel would be in the top layer, over the markers, and Astro has no script to
// open it, so the group's own stays closed and a Popover with the same content stands in the page.
// `AvatarGroupAnatomy.css` shows it there. The class around both is what the recipe styles the names by.
//
// The faces are `lg`, so each is 3rem wide and 2.25rem after the last. The group starts 2rem from the
// stage's start and 2.5rem from its top, with 0.5rem of padding. The dashed lines mark the edges of the
// group and of its list.
/**
 * The parts of a large group of 12 people that shows 3 of them, with its panel open. The app has loaded
 * 5 of the 12.
 *
 * 1. **Group** — The root, which holds the list, the count and the panel. It keeps the faces' levels to itself, so none covers a menu elsewhere on the page.
 * 2. **List** — A `<ul>` named by `label` or `ariaLabelledby`, which wraps its faces onto as many rows as they need.
 * 3. **Face** — An `<li>` that holds the person's Avatar, in a link when they have an `href`. The first face is on top of the second, and so on.
 * 4. **Count** — How many people don't show. It's a button that opens the panel, a link with `countHref` or plain text with `plain`.
 * 5. **Panel** — A Popover titled like the count's name, with a list of the people the group hides.
 * 6. **Name** — A person the group hides, and a link when they have an `href`.
 * 7. **Last line** — How many more people there are that the app hasn't loaded. Without a larger `total` there's none.
 * 8. **Focus ring** — The outline around the ring of a face that's a link, or of the count, when it has keyboard focus. The face comes to the front, so you see all of it.
 *
 * @category Components/Data Display/Avatar Group
 * @requires interactivity
 */
export default function AvatarGroupAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div
				inert
				class="_position:relative _flex-shrink:[0] _box-sizing:[border-box] _width:[18rem] _padding-top:[2.5rem] _padding-inline:[2rem]"
			>
				<div class="avatar-group _position:relative _box-sizing:[border-box] _padding:[0.5rem]">
					<IAvatarGroup label="Team" people={people} max={SHOWN} total={TOTAL} size="lg" />
					<IPopover
						id="anatomy"
						class="avatar-group-anatomy-panel"
						title={`+${TOTAL - SHOWN} more people`}
						arrow={false}
					>
						<ul data-slot="rows" role="list">
							{people.slice(SHOWN).map((person) => (
								<li key={person.value} data-slot="row">
									<a href={person.href}>{person.name}</a>
								</li>
							))}
							<li data-slot="rest">{`and ${TOTAL - people.length} more`}</li>
						</ul>
					</IPopover>
					<span
						aria-hidden="true"
						class="_position:absolute _inset:[0] _border-width:[1px] _border-style:dashed _border-color:text _border-radius:[0.25rem]"
					/>
					<span
						aria-hidden="true"
						class="_position:absolute _top:[0.25rem] _inset-inline-start:[0.25rem] _width:[8rem] _height:[3.5rem] _box-sizing:[border-box] _border-width:[1px] _border-style:dashed _border-color:text _border-radius:[0.25rem]"
					/>
					{/* The focus ring, drawn around the first face as `useAvatarGroupRecipe.ts` draws it on a link's
					    `:focus-visible`: 2px solid `@color.focus`, right outside the group's ring. */}
					<span
						aria-hidden="true"
						class="_position:absolute _top:[0.5rem] _inset-inline-start:[0.5rem] _width:[3rem] _height:[3rem] _border-radius:full _outline-width:[2px] _outline-style:solid _outline-color:focus"
					/>
				</div>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[8.75rem] _inset-inline-start:[0] _margin-top:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[0] _inset-inline-start:[8.375rem] _flex-direction:column _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[0] _inset-inline-start:[5.625rem] _flex-direction:column _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[2rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[0] _inset-inline-start:[10.875rem] _flex-direction:column _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_width:[0] _height:[2rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[8.5rem] _inset-inline-end:[0] _margin-top:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_width:[1.25rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[11.75rem] _inset-inline-end:[0] _margin-top:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_width:[4.375rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _top:[15.25rem] _inset-inline-end:[0] _margin-top:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_width:[7.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						7
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="8"
					class="_position:absolute _top:[4.5rem] _inset-inline-start:[0] _margin-top:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						8
					</span>
					<span class="_width:[1.125rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
