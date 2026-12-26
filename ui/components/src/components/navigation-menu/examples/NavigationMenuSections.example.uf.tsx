import "virtual:styleframe.css";
import INavigationMenu from "../styled/INavigationMenu.uf.tsx";
import { items } from "./items";

/**
 * Two sections and a link, with the current page inside the first section. The line is on its link and
 * on its section's button.
 *
 * @category Components/Navigation/Navigation Menu
 */
export default function NavigationMenuSections() {
	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[12rem]">
			<INavigationMenu items={items} label="Shop" current="#headphones" />
		</div>
	);
}
