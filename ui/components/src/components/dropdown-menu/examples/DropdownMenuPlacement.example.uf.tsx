import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../styled/IDropdownMenuItem.uf.tsx";

// Two by two, with room on every side, so each menu opens on its own in a small frame too.
/**
 * A menu on each side of its button, lined up with its start edge. `start` and `end` follow the
 * reading direction, and each flips to the opposite side when there's no room, or goes below or above
 * on a narrow screen.
 *
 * @category Components/Overlays/Dropdown Menu
 */
export default function DropdownMenuPlacement() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(2,max-content)] _justify-content:center _gap:sm _padding-y:[10rem]">
			<IButton popovertarget="placement-top" ariaHaspopup="menu" variant="outline" label="Top" />
			<IDropdownMenu id="placement-top" placement="top">
				<IDropdownMenuItem>Edit</IDropdownMenuItem>
				<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
				<IDropdownMenuItem>Archive</IDropdownMenuItem>
			</IDropdownMenu>
			<IButton
				popovertarget="placement-bottom"
				ariaHaspopup="menu"
				variant="outline"
				label="Bottom"
			/>
			<IDropdownMenu id="placement-bottom" placement="bottom">
				<IDropdownMenuItem>Edit</IDropdownMenuItem>
				<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
				<IDropdownMenuItem>Archive</IDropdownMenuItem>
			</IDropdownMenu>
			<IButton
				popovertarget="placement-start"
				ariaHaspopup="menu"
				variant="outline"
				label="Start"
			/>
			<IDropdownMenu id="placement-start" placement="start">
				<IDropdownMenuItem>Edit</IDropdownMenuItem>
				<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
				<IDropdownMenuItem>Archive</IDropdownMenuItem>
			</IDropdownMenu>
			<IButton popovertarget="placement-end" ariaHaspopup="menu" variant="outline" label="End" />
			<IDropdownMenu id="placement-end" placement="end">
				<IDropdownMenuItem>Edit</IDropdownMenuItem>
				<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
				<IDropdownMenuItem>Archive</IDropdownMenuItem>
			</IDropdownMenu>
		</div>
	);
}
