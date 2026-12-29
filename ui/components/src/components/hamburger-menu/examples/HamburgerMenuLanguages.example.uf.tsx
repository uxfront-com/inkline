import "virtual:styleframe.css";
import IHamburgerMenu from "../styled/IHamburgerMenu.uf.tsx";

/**
 * The word in German, and in Arabic, where it's on the left of the bars.
 *
 * @category Components/Navigation/HamburgerMenu
 */
export default function HamburgerMenuLanguages() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _gap:md">
			<IHamburgerMenu lang="de" label="Menü" showLabel={true} />
			<IHamburgerMenu lang="ar" dir="rtl" label="القائمة" showLabel={true} />
		</div>
	);
}
