import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IHamburgerMenu from "../styled/IHamburgerMenu.uf.tsx";

/** @category Components/Navigation/HamburgerMenu */
export default function HamburgerMenuOpen() {
	const open = ref(true);
	return (
		<div>
			<IHamburgerMenu v-model:open={open.value} />
		</div>
	);
}
