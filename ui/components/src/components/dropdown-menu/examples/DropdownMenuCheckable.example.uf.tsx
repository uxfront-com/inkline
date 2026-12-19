import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../styled/IDropdownMenu.uf.tsx";
import IDropdownMenuCheckboxItem from "../styled/IDropdownMenuCheckboxItem.uf.tsx";
import IDropdownMenuRadioGroup from "../styled/IDropdownMenuRadioGroup.uf.tsx";
import IDropdownMenuRadioItem from "../styled/IDropdownMenuRadioItem.uf.tsx";
import IDropdownMenuSeparator from "../styled/IDropdownMenuSeparator.uf.tsx";

// Room below the button, so its menu opens on its own side in a small frame too.
/**
 * A checkbox item that turns an option on and off, and a Sort by group of radio items, of which one is
 * checked. A click or `Space` keeps the menu open, so people can change several, and `Enter` closes it.
 *
 * @category Components/Overlays/Dropdown Menu
 */
export default function DropdownMenuCheckable() {
	const archived = ref(false);
	const sort = ref("name");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[23rem]">
			<IButton popovertarget="view-options" ariaHaspopup="menu" variant="outline" label="View" />
			<IDropdownMenu id="view-options">
				<IDropdownMenuCheckboxItem v-model:checked={archived.value}>
					Show archived
				</IDropdownMenuCheckboxItem>
				<IDropdownMenuSeparator />
				<IDropdownMenuRadioGroup label="Sort by" v-model:value={sort.value}>
					<IDropdownMenuRadioItem value="name">Name</IDropdownMenuRadioItem>
					<IDropdownMenuRadioItem value="modified">Date modified</IDropdownMenuRadioItem>
					<IDropdownMenuRadioItem value="size">Size</IDropdownMenuRadioItem>
				</IDropdownMenuRadioGroup>
			</IDropdownMenu>
		</div>
	);
}
