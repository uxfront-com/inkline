import "virtual:styleframe.css";
import IHamburgerMenu from "../styled/IHamburgerMenu.uf.tsx";

/**
 * The bars alone, and with the word beside them. Both are named "Menu".
 *
 * @category Components/Navigation/HamburgerMenu
 */
export default function HamburgerMenuLabel() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _gap:md">
			<IHamburgerMenu />
			<IHamburgerMenu showLabel={true} />
		</div>
	);
}
