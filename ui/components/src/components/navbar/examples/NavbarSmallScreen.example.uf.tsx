import "virtual:styleframe.css";
import "./NavbarSmallScreen.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavigationMenu from "../../navigation-menu/styled/INavigationMenu.uf.tsx";
import INavbar from "../styled/INavbar.uf.tsx";
import { items } from "./items";

/**
 * A phone's bar, at any width of the window. The search and the links are each behind their own
 * button.
 *
 * @category Components/Navigation/Navbar
 */
export default function NavbarSmallScreen() {
	return (
		<div class="_width:[20rem] _max-width:[100%] _padding-bottom:[18rem]">
			<INavbar class="navbar-folded">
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
						<INavigationMenu
							class="navigation-menu-folded"
							items={items}
							collapse="never"
							label="Shop, on a small screen"
						/>
					),
					search: () => (
						<form action="/search" class="_display:grid">
							<IInput
								type="search"
								name="q"
								size="sm"
								ariaLabel="Search the shop"
								placeholder="Search the shop"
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
		</div>
	);
}
