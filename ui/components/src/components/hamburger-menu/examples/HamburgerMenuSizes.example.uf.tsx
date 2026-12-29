import "virtual:styleframe.css";
import IHamburgerMenu from "../styled/IHamburgerMenu.uf.tsx";

/**
 * The three sizes, from `sm` to `lg`, each with its word.
 *
 * @category Components/Navigation/HamburgerMenu
 */
export default function HamburgerMenuSizes() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _gap:md">
			<IHamburgerMenu size="sm" showLabel={true} />
			<IHamburgerMenu size="md" showLabel={true} />
			<IHamburgerMenu size="lg" showLabel={true} />
		</div>
	);
}
