import "virtual:styleframe.css";
import "./NavigationMenuSmallScreen.css";
import INavigationMenu from "../styled/INavigationMenu.uf.tsx";
import { items } from "./items";

/**
 * The folded list, at any width of the window. Its sections open in place, several at a time.
 *
 * @category Components/Navigation/Navigation Menu
 */
export default function NavigationMenuSmallScreen() {
	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[18rem]">
			{" "}
			<INavigationMenu
				class="navigation-menu-folded"
				items={items}
				label="Shop, on a small screen"
				current="#headphones"
				collapse="never"
			/>
		</div>
	);
}
