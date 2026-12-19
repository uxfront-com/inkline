import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITooltip from "../../tooltip/styled/ITooltip.uf.tsx";
import IDropdownMenu from "../styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuSeparator from "../styled/IDropdownMenuSeparator.uf.tsx";

// Room below the button, so its menu opens on its own side in a small frame too.
/**
 * An icon-only More actions button, named by its label, with a Tooltip that shows the same name. The
 * Tooltip stays closed while the menu is open, and when focus comes back from it.
 *
 * @category Components/Overlays/Dropdown Menu
 */
export default function DropdownMenuIcon() {
	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[23rem]">
			<IButton
				id="more-actions-trigger"
				popovertarget="more-actions"
				ariaHaspopup="menu"
				variant="ghost"
				iconOnly={true}
				label="More actions"
			>
				{{
					leading: () => (
						<svg
							viewBox="0 0 24 24"
							width="1em"
							height="1em"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<circle cx="12" cy="12" r="1" />
							<circle cx="19" cy="12" r="1" />
							<circle cx="5" cy="12" r="1" />
						</svg>
					),
				}}
			</IButton>
			<ITooltip trigger="more-actions-trigger" type="label" label="More actions" />
			<IDropdownMenu id="more-actions">
				<IDropdownMenuItem>Edit</IDropdownMenuItem>
				<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
				<IDropdownMenuItem>Archive</IDropdownMenuItem>
				<IDropdownMenuSeparator />
				<IDropdownMenuItem destructive={true}>Delete file</IDropdownMenuItem>
			</IDropdownMenu>
		</div>
	);
}
