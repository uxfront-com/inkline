import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { navbarRecipe } from "virtual:styleframe";

import IButton from "../../button/styled/IButton.uf.tsx";
import INavbarBase from "../headless/INavbarBase.uf.tsx";
import type { NavbarProps } from "../types.ts";

/**
 * The styled Navbar: the headless bar with the theme's navbar recipe, and an `IButton` for the button
 * that opens its search on a small screen. It holds a site's brand, its Navigation Menu, a search and a
 * few actions, in that order. With `position="sticky"` it stays at the top, and the page keeps focus and
 * headings clear of it. `color` is the bar's alone, so give what's inside the same one.
 */
export default function INavbar({ position = "static", color = "neutral" }: NavbarProps) {
	const slots = defineSlots<{
		/** A link home, with your logo or your name in it. */
		brand?(): Element;
		/** The Navigation Menu, with the site's links. */
		default?(): Element;
		/** A search form with an `action`, so it works before the script runs. */
		search?(): Element;
		/**
		 * Takes the place of the button that opens the search on a small screen. Set its `popovertarget`
		 * and `ariaControls` to `controls`, and give it a name, like in another language. It isn't Menu's
		 * button, which is the Navigation Menu's: `menuLabel` renames that one on `INavigationMenu`, and
		 * only `INavigationMenuBase` has a `toggle` slot that takes a button of your own in its place.
		 */
		toggle?(props: { controls: string }): Element;
		/** A few buttons and links, and an account menu. */
		actions?(): Element;
	}>();

	return (
		<INavbarBase class={navbarRecipe({ color })} position={position} data-color={color}>
			{{
				brand: slots.brand,
				default: slots.default,
				search: slots.search,
				// Always filled, since a slot that's only handed on loses `controls` on Angular.
				toggle: ({ controls }) => (
					<>
						{slots.toggle?.({ controls }) ?? (
							<IButton
								iconOnly={true}
								label="Search"
								variant="ghost"
								color={color}
								popovertarget={controls}
								ariaControls={controls}
							>
								{{
									leading: () => (
										<svg
											viewBox="0 0 16 16"
											fill="none"
											stroke="currentColor"
											stroke-width="1.5"
											stroke-linecap="round"
										>
											<path d="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.5-1.5L14 14" />
										</svg>
									),
								}}
							</IButton>
						)}
					</>
				),
				actions: slots.actions,
			}}
		</INavbarBase>
	);
}
