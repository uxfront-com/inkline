import "virtual:styleframe.css";
import "./NavbarAnatomy.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavigationMenu from "../../navigation-menu/styled/INavigationMenu.uf.tsx";
import type { NavigationMenuItem } from "../../navigation-menu/types.ts";
import INavbar from "../styled/INavbar.uf.tsx";

const items: Array<NavigationMenuItem> = [{ label: "Pricing", href: "#pricing" }];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. Its stylesheet gives each part a fixed size, in two rows so it fits a phone, and the
// markers' places are the parts' own: 2, 3 and 4 above, 5 and 6 below, 7 at the start and 1 at the end.
// The stage is `ltr`, since its English names read left to right on any page.
/**
 * The parts, all at once, so the search button is there with the search it stands in for. The dashed
 * lines are around the parts, which draw nothing themselves.
 *
 * 1. **Bar** — The root, a `<header>`. Its background goes to the edges of the screen, with a line below.
 * 2. **Brand** — A link home, with your logo or your name in it.
 * 3. **Navigation** — A Navigation Menu, with the site's links. Its own button, Menu, opens them on a small screen.
 * 4. **Search button** — Opens the search on a small screen. A wide one doesn't show it.
 * 5. **Search** — Optional. A search form, in the bar on a wide screen and in a row under it on a small one.
 * 6. **Actions** — Optional. A few links and buttons, like the cart and an account menu.
 * 7. **Focus ring** — An outline around the link or the button that has keyboard focus.
 *
 * @category Components/Navigation/Navbar
 */
export default function NavbarAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div inert dir="ltr" class="_padding-y:[2.5rem] _padding-x:[1.75rem]">
				<div class="_position:relative">
					<INavbar class="navbar-anatomy">
						{{
							brand: () => (
								<a href="#home">
									<svg
										viewBox="0 0 20 20"
										width="20"
										height="20"
										fill="currentColor"
										aria-hidden="true"
									>
										<path d="M10 1 19 18H14L10 10 6 18H1Z" />
									</svg>
									Acme
								</a>
							),
							default: () => <INavigationMenu items={items} label="Anatomy" collapse="never" />,
							search: () => (
								<form action="/search">
									<IInput
										type="search"
										name="q"
										size="sm"
										ariaLabel="Search"
										placeholder="Search"
									/>
								</form>
							),
							actions: () => (
								<ILink
									class="_font-size:sm"
									variant="standalone"
									color="neutral"
									label="Cart"
									href="#cart"
								/>
							),
						}}
					</INavbar>
					<span
						aria-hidden="true"
						data-anatomy="1"
						class="_position:absolute _inset-inline-end:[-1.75rem] _top:[2.75rem] _display:flex _align-items:center"
					>
						<span class="_flex-shrink:[0] _width:[0.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							1
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="2"
						class="_position:absolute _inset-inline-start:[2.375rem] _bottom:[calc(100%_-_0.625rem)] _flex-direction:column _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							2
						</span>
						<span class="_flex-shrink:[0] _width:[0] _height:[1.125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						data-anatomy="3"
						class="_position:absolute _inset-inline-start:[7.5rem] _bottom:[calc(100%_-_0.625rem)] _flex-direction:column _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							3
						</span>
						<span class="_flex-shrink:[0] _width:[0] _height:[1.125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						data-anatomy="4"
						class="_position:absolute _inset-inline-start:[11.5rem] _bottom:[calc(100%_-_0.625rem)] _flex-direction:column _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							4
						</span>
						<span class="_flex-shrink:[0] _width:[0] _height:[1.125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						data-anatomy="5"
						class="_position:absolute _inset-inline-start:[4.625rem] _top:[calc(100%_-_0.625rem)] _flex-direction:column _display:flex _align-items:center"
					>
						<span class="_flex-shrink:[0] _width:[0] _height:[1.125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							5
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="6"
						class="_position:absolute _inset-inline-start:[11.125rem] _top:[calc(100%_-_0.625rem)] _flex-direction:column _display:flex _align-items:center"
					>
						<span class="_flex-shrink:[0] _width:[0] _height:[1.125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							6
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="7"
						class="_position:absolute _inset-inline-start:[-1.75rem] _top:[1.25rem] _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							7
						</span>
						<span class="_flex-shrink:[0] _width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					</span>
				</div>
			</div>
		</div>
	);
}
