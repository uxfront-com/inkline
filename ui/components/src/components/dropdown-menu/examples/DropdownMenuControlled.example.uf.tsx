import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuSeparator from "../styled/IDropdownMenuSeparator.uf.tsx";
import type { DropdownMenuCloseReason } from "../types.ts";

// Room below the button, so its menu opens on its own side in a small frame too.
/**
 * A menu whose `open` is bound, with the state and the reason it last closed for: `escape`, `outside`,
 * `select`, `tab`, `trigger` or `closed`.
 *
 * @category Components/Overlays/Dropdown Menu
 */
export default function DropdownMenuControlled() {
	const open = ref(false);
	const reason = ref<DropdownMenuCloseReason | "nothing yet">("nothing yet");

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:sm _padding-bottom:[19rem]">
			<IButton
				popovertarget="document-actions"
				ariaHaspopup="menu"
				variant="outline"
				label="Actions"
			/>
			<IDropdownMenu
				id="document-actions"
				v-model:open={open.value}
				onClose={(next: DropdownMenuCloseReason) => {
					reason.value = next;
				}}
			>
				<IDropdownMenuItem shortcut="⌘E">Edit</IDropdownMenuItem>
				<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
				<IDropdownMenuSeparator />
				<IDropdownMenuItem destructive={true}>Delete file</IDropdownMenuItem>
			</IDropdownMenu>
			<p class="_margin:0 _font-size:sm">
				open is {open.value ? "true" : "false"}, and it last closed with {reason.value}
			</p>
		</div>
	);
}
