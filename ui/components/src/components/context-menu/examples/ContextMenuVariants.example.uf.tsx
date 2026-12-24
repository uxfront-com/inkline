import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuSeparator from "../../dropdown-menu/styled/IDropdownMenuSeparator.uf.tsx";
import IContextMenu from "../styled/IContextMenu.uf.tsx";

// Each row is an area of its own, since a look belongs to the menu. Room below the last one, so a menu
// fits in a small frame too.
/**
 * The three colors, the three variants and the three sizes. `neutral` follows the page's theme, and
 * `light` and `dark` keep theirs. The items follow their menu, in the Dropdown Menu too.
 *
 * @category Components/Overlays/Context Menu
 */
export default function ContextMenuVariants() {
	const looks = [
		{ color: "neutral", variant: "solid", size: "md" },
		{ color: "light", variant: "soft", size: "sm" },
		{ color: "dark", variant: "subtle", size: "lg" },
	] as const;

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:sm _padding-bottom:[12rem]">
			<ul class="_box-sizing:[border-box] _width:full _max-width:[24rem] _margin:0 _padding:0 _list-style:none">
				{looks.map((look) => (
					<li
						key={look.color}
						id={`${look.color}-row`}
						data-context-value={look.color}
						class="_display:flex _align-items:center _gap:sm _box-sizing:[border-box] _min-height:[2.75rem] _padding-inline:[0.75rem] _padding-block:[0.25rem] _border-radius:md _font-size:sm"
					>
						<span class="_flex-grow:[1] _min-width:[0]">{`${look.color}, ${look.variant}, ${look.size}`}</span>
						<IButton
							popovertarget={`${look.color}-actions`}
							ariaHaspopup="menu"
							variant="outline"
							size="sm"
							label="Actions"
							ariaLabel={`Actions for ${look.color}`}
						/>
						<IDropdownMenu
							id={`${look.color}-actions`}
							color={look.color}
							variant={look.variant}
							size={look.size}
						>
							<IDropdownMenuItem shortcut="⌘R">Rename</IDropdownMenuItem>
							<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
							<IDropdownMenuSeparator />
							<IDropdownMenuItem destructive={true}>Delete file</IDropdownMenuItem>
						</IDropdownMenu>
						<IContextMenu
							id={`${look.color}-menu`}
							area={`${look.color}-row`}
							label={`Actions for ${look.color}`}
							color={look.color}
							variant={look.variant}
							size={look.size}
						>
							<IDropdownMenuItem shortcut="⌘R">Rename</IDropdownMenuItem>
							<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
							<IDropdownMenuSeparator />
							<IDropdownMenuItem destructive={true}>Delete file</IDropdownMenuItem>
						</IContextMenu>
					</li>
				))}
			</ul>
		</div>
	);
}
