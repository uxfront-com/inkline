import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavigationMenu from "../../navigation-menu/styled/INavigationMenu.uf.tsx";
import INavbar from "../styled/INavbar.uf.tsx";
import { items } from "./items";

/**
 * A link and an account menu as the actions. The menu is a Dropdown Menu, and its button names it.
 *
 * @category Components/Navigation/Navbar
 */
export default function NavbarAccount() {
	const status = ref("");
	return (
		<div class="_width:[60rem] _max-width:[100%] _padding-bottom:[14rem]">
			<INavbar>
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
					default: () => (
						<INavigationMenu items={items} collapse="sm" label="Shop, with an account" />
					),
					actions: () => (
						<>
							<ILink
								class="_font-size:sm"
								variant="standalone"
								color="neutral"
								label="Cart"
								href="#cart"
							/>
							<IButton
								label="Account"
								variant="outline"
								size="sm"
								popovertarget="navbar-account"
								ariaHaspopup="menu"
							/>
							<IDropdownMenu id="navbar-account">
								<IDropdownMenuItem onSelect={() => (status.value = "Your orders.")}>
									Orders
								</IDropdownMenuItem>
								<IDropdownMenuItem onSelect={() => (status.value = "You signed out.")}>
									Sign out
								</IDropdownMenuItem>
							</IDropdownMenu>
						</>
					),
				}}
			</INavbar>
			<p role="status" class="_min-height:[1.5rem] _padding:md">
				{status.value}
			</p>
		</div>
	);
}
