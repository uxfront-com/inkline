import "virtual:styleframe.css";
import "./NavigationMenuAnatomy.css";
import INavigationMenu from "../styled/INavigationMenu.uf.tsx";
import type { NavigationMenuItem } from "../types.ts";

const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{
				label: "Sound",
				items: [
					{ label: "Headphones", href: "#headphones", description: "Over and in ear" },
					{ label: "Speakers", href: "#speakers" },
				],
			},
		],
	},
	{ label: "Pricing", href: "#pricing" },
];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. Its stylesheet gives the navigation a fixed size and keeps the panel in the page, so
// the markers' places are the parts' own: 2, 3 and 4 above the row, 5 and 9 at the start, 6, 7, 8 and 10
// at the end, and 1 below. The stage is `ltr`, since its English names read left to right on any page.
/**
 * The parts, all at once, so the Menu button is beside the row it stands in for, and a section is open.
 * The dashed lines are the container and the list, which draw nothing themselves.
 *
 * 1. **Container** — The root, a `<nav>` with a name. You don't see it.
 * 2. **Menu button** — Opens the list on a small screen. A wide one doesn't show it.
 * 3. **List** — A `<ul>` with one item for each link and section.
 * 4. **Section button** — Opens a panel. Its arrow says so.
 * 5. **Panel** — The links of one section, right after its button.
 * 6. **Group** — Some of a panel's links. Its heading is optional.
 * 7. **Link** — Goes to a page, from the row or from a panel.
 * 8. **Description** — Optional. A line under a link in a panel.
 * 9. **Current mark** — A line on the current page's link and on its section's button.
 * 10. **Focus ring** — An outline around the link or the button that has keyboard focus.
 *
 * @category Components/Navigation/Navigation Menu
 */
export default function NavigationMenuAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div inert dir="ltr" class="_padding-y:[2.5rem] _padding-x:[2rem]">
				<div class="_position:relative">
					<INavigationMenu
						class="navigation-menu-anatomy"
						items={items}
						label="Anatomy"
						current="#headphones"
						collapse="never"
					/>
					{/* The container has no edge of its own, so this dashed line stands for it. */}
					<span
						aria-hidden="true"
						class="_position:absolute _inset:[0] _outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[4px]"
					/>
					<span
						aria-hidden="true"
						data-anatomy="1"
						class="_position:absolute _inset-inline-start:[0.5rem] _top:[calc(100%_+_0.25rem)] _display:flex _flex-direction:column _align-items:center"
					>
						<span class="_flex-shrink:[0] _width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							1
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="2"
						class="_position:absolute _inset-inline-start:[0.5rem] _bottom:[calc(100%_-_0.5rem)] _display:flex _flex-direction:column _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							2
						</span>
						<span class="_flex-shrink:[0] _width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						data-anatomy="3"
						class="_position:absolute _inset-inline-start:[12.625rem] _bottom:[calc(100%_-_0rem)] _display:flex _flex-direction:column _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							3
						</span>
						<span class="_flex-shrink:[0] _width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						data-anatomy="4"
						class="_position:absolute _inset-inline-start:[5.125rem] _bottom:[calc(100%_-_0.5rem)] _display:flex _flex-direction:column _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							4
						</span>
						<span class="_flex-shrink:[0] _width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						data-anatomy="5"
						class="_position:absolute _inset-inline-start:[-1.75rem] _top:[3.375rem] _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							5
						</span>
						<span class="_flex-shrink:[0] _width:[3.25rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						data-anatomy="6"
						class="_position:absolute _inset-inline-end:[-1.75rem] _top:[3.405rem] _display:flex _align-items:center"
					>
						<span class="_flex-shrink:[0] _width:[7.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							6
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="7"
						class="_position:absolute _inset-inline-end:[-1.75rem] _top:[5.565rem] _display:flex _align-items:center"
					>
						<span class="_flex-shrink:[0] _width:[5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							7
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="8"
						class="_position:absolute _inset-inline-end:[-1.75rem] _top:[7.345rem] _display:flex _align-items:center"
					>
						<span class="_flex-shrink:[0] _width:[4rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							8
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="9"
						class="_position:absolute _inset-inline-start:[-1.75rem] _top:[5.565rem] _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							9
						</span>
						<span class="_flex-shrink:[0] _width:[3.7rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						data-anatomy="10"
						class="_position:absolute _inset-inline-end:[-1.75rem] _top:[9.505rem] _display:flex _align-items:center"
					>
						<span class="_flex-shrink:[0] _width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							10
						</span>
					</span>
				</div>
			</div>
		</div>
	);
}
