import "virtual:styleframe.css";
import "./NavbarPage.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavigationMenu from "../../navigation-menu/styled/INavigationMenu.uf.tsx";
import INavbar from "../styled/INavbar.uf.tsx";
import { items } from "./items";

const lines: Array<number> = [...Array(24).keys()];

// `position` and `color` keep their defaults, since the preview has a control only for a prop the example
// leaves alone. The stylesheet has the links follow the bar's color.
/**
 * Every part, in a page that scrolls. Set `position` to `sticky` and the bar stays at the top.
 * Under 640px, the search is behind its button and the links are behind Menu.
 *
 * @category Components/Navigation/Navbar
 */
export default function NavbarPlayground() {
	return (
		<div class="navbar-page" role="region" aria-label="A shop's page" tabindex="0">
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
					default: () => <INavigationMenu items={items} collapse="sm" />,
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
			<div class="_display:grid _gap:md _padding:md">
				{lines.map((line) => (
					<p key={line}>Scroll this page to see what the bar does.</p>
				))}
			</div>
		</div>
	);
}
