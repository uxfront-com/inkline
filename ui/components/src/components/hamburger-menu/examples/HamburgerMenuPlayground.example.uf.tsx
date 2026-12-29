import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IHamburgerMenu from "../styled/IHamburgerMenu.uf.tsx";

/**
 * A button named "Menu", with every other prop left to its default.
 *
 * @category Components/Navigation/HamburgerMenu
 */
export default function HamburgerMenuPlayground() {
	const open = ref(false);
	return (
		<div>
			<IHamburgerMenu label="Menu" v-model:open={open.value} />
		</div>
	);
}
