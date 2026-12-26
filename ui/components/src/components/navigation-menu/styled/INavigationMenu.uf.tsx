import { defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { navigationMenuRecipe } from "virtual:styleframe";

import IHamburgerMenu from "../../hamburger-menu/styled/IHamburgerMenu.uf.tsx";
import ILinkBase from "../../link/headless/ILinkBase.uf.tsx";
import INavigationMenuBase from "../headless/INavigationMenuBase.uf.tsx";
import type { NavigationMenuLink, NavigationMenuProps } from "../types.ts";

/**
 * The styled Navigation Menu: the headless navigation with the theme's navigation menu recipe, and an
 * `IHamburgerMenu` for the button that opens its list on a small screen. It holds a site's main links,
 * and buttons that open panels of more of them. Below the width `collapse` names, the whole list folds
 * behind that button, and its sections open in place.
 */
export default function INavigationMenu({
	items,
	label = "Main",
	current = "",
	menuLabel = "Menu",
	collapse = "md",
	color = "neutral",
	variant = "ghost",
	size = "md",
}: NavigationMenuProps) {
	// Whether the folded list is open. On a wide screen there's none to open, so it goes back to `false`.
	const open = defineModel<boolean>("open", { default: false });
	const slots = defineSlots<{
		/** Takes the place of a link, for your router's link or a picture. Set `aria-current="page"` on it when `current` is true. */
		item?(props: { item: NavigationMenuLink; current: boolean }): Element;
	}>();

	return (
		<INavigationMenuBase
			class={navigationMenuRecipe({ color, variant, size })}
			v-model:open={open.value}
			items={items}
			label={label}
			current={current}
			menuLabel={menuLabel}
			collapse={collapse}
			color={color}
			variant={variant}
			size={size}
		>
			{{
				// Always filled, since a slot that's only handed on draws nothing on Angular.
				item: ({ item, current: here }) => (
					<>
						{slots.item?.({ item, current: here }) ?? (
							<ILinkBase
								label={item.label}
								href={item.href}
								variant="standalone"
								aria-current={here ? "page" : undefined}
							/>
						)}
					</>
				),
				toggle: ({ controls }) => (
					<IHamburgerMenu
						v-model:open={open.value}
						color={color}
						size={size}
						ariaLabel={menuLabel}
						ariaControls={controls}
						popovertarget={controls}
					/>
				),
			}}
		</INavigationMenuBase>
	);
}
