import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuSeparator from "../styled/IDropdownMenuSeparator.uf.tsx";

// Room below the button, so its menu opens on its own side in a small frame too.
/**
 * Items with an icon and a shortcut, and a destructive item last, after a separator. The icons are
 * decorative, and the shortcuts only show the keys, which your app handles.
 *
 * @category Components/Overlays/Dropdown Menu
 */
export default function DropdownMenuItems() {
	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[23rem]">
			<IButton popovertarget="file-actions" ariaHaspopup="menu" variant="outline" label="File" />
			<IDropdownMenu id="file-actions">
				<IDropdownMenuItem shortcut="⌘E">
					{{
						default: () => <>Edit</>,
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
								<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
								<path d="m15 5 4 4" />
							</svg>
						),
					}}
				</IDropdownMenuItem>
				<IDropdownMenuItem shortcut="⌘D">
					{{
						default: () => <>Duplicate</>,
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
								<rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
								<path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
							</svg>
						),
					}}
				</IDropdownMenuItem>
				<IDropdownMenuItem>
					{{
						default: () => <>Archive</>,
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
								<rect width="20" height="5" x="2" y="3" rx="1" />
								<path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
								<path d="M10 12h4" />
							</svg>
						),
					}}
				</IDropdownMenuItem>
				<IDropdownMenuSeparator />
				<IDropdownMenuItem destructive={true}>
					{{
						default: () => <>Delete file</>,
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
								<path d="M3 6h18" />
								<path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
								<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
								<path d="M10 11v6" />
								<path d="M14 11v6" />
							</svg>
						),
					}}
				</IDropdownMenuItem>
			</IDropdownMenu>
		</div>
	);
}
