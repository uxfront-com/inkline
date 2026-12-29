import "virtual:styleframe.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import INavigationMenu from "../../navigation-menu/styled/INavigationMenu.uf.tsx";
import INavbar from "../styled/INavbar.uf.tsx";
import { items } from "./items";

const colors = ["neutral", "light", "dark"] as const;

// Each bar is in an `<article>`, so it isn't one more banner on the page.
/**
 * The three colors, with the same one on the bar, its links and its search, and a logo that takes
 * the text's color. `neutral` follows the theme, and the other two stay the same in every theme.
 *
 * @category Components/Navigation/Navbar
 */
export default function NavbarColors() {
	return (
		<div class="_width:[60rem] _max-width:[100%] _display:grid _gap:lg _padding-bottom:[14rem]">
			{colors.map((color) => (
				<article key={color}>
					<INavbar color={color}>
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
									items={items}
									color={color}
									collapse="sm"
									label={`Shop, ${color}`}
									current="#pricing"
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
										color={color}
									/>
								</form>
							),
						}}
					</INavbar>
				</article>
			))}
		</div>
	);
}
