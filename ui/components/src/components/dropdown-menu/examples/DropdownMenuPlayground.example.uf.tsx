import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuSeparator from "../styled/IDropdownMenuSeparator.uf.tsx";

// Room below the button, so its menu opens on its own side in a small frame too.
/**
 * An outline Actions button with its menu, and every other prop left to its default.
 *
 * @category Components/Overlays/Dropdown Menu
 */
export default function DropdownMenuPlayground() {
	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[19rem]">
			<IButton
				popovertarget="playground-actions"
				ariaHaspopup="menu"
				variant="outline"
				label="Actions"
			/>
			<IDropdownMenu id="playground-actions">
				<IDropdownMenuItem shortcut="⌘E">Edit</IDropdownMenuItem>
				<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
				<IDropdownMenuSeparator />
				<IDropdownMenuItem destructive={true}>Delete file</IDropdownMenuItem>
			</IDropdownMenu>
		</div>
	);
}
