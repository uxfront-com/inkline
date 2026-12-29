import "virtual:styleframe.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import INavigationMenu from "../../navigation-menu/styled/INavigationMenu.uf.tsx";
import INavbar from "../styled/INavbar.uf.tsx";
import { items } from "./items";

/**
 * A search form in the bar. Under 640px it's behind its button, and opens as a row under the bar.
 *
 * @category Components/Navigation/Navbar
 */
export default function NavbarSearch() {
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
						<INavigationMenu items={items} collapse="sm" label="Shop, with a search" />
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
				}}
			</INavbar>
		</div>
	);
}
