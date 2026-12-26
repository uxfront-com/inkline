import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import INavigationMenu from "../styled/INavigationMenu.uf.tsx";
import { items } from "./items";

/**
 * Two sections and a link, with every prop written out. Press a section to open it. In a narrow
 * window, the list is behind the Menu button.
 *
 * @category Components/Navigation/Navigation Menu
 */
export default function NavigationMenuPlayground() {
	const open = ref(false);
	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[12rem]">
			{" "}
			<INavigationMenu
				items={items}
				label="Main"
				current="#headphones"
				menuLabel="Menu"
				collapse="md"
				color="neutral"
				variant="ghost"
				size="md"
				v-model:open={open.value}
			/>
		</div>
	);
}
