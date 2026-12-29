import "virtual:styleframe.css";
import IHamburgerMenu from "../styled/IHamburgerMenu.uf.tsx";

/**
 * The three colors, each on the surface it's for. `neutral` follows the theme, and `light` and `dark`
 * stay as they are in both modes.
 *
 * @category Components/Navigation/HamburgerMenu
 */
export default function HamburgerMenuColors() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _gap:md">
			<div class="_padding:md _border-radius:md">
				<IHamburgerMenu showLabel={true} />
			</div>
			<div class="_padding:md _border-radius:md _background-color:white">
				<IHamburgerMenu color="light" showLabel={true} />
			</div>
			<div class="_padding:md _border-radius:md _background-color:gray-900">
				<IHamburgerMenu color="dark" showLabel={true} />
			</div>
		</div>
	);
}
