import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDialog from "../../dialog/styled/IDialog.uf.tsx";
import IDropdownMenu from "../styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../styled/IDropdownMenuItem.uf.tsx";

// The menu is rendered inside the dialog, or the dialog would make it inert. The frame around an embed
// is as tall as its content, and the dialog opens inside it, so the example has a height of its own.
/**
 * A menu in a Dialog. The first `Escape` closes only the menu, and the next one the Dialog.
 *
 * @category Components/Overlays/Dropdown Menu
 */
export default function DropdownMenuDialog() {
	const open = ref(false);

	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[26rem]">
			<IButton
				label="Edit post"
				onClick={() => {
					open.value = true;
				}}
			/>
			<IDialog
				id="edit-post"
				title="Edit post"
				open={open.value}
				onClose={() => {
					open.value = false;
				}}
			>
				{{
					default: () => (
						<>
							<p class="_margin:0 _margin-bottom:sm">Add a block after the last paragraph.</p>
							<IButton
								popovertarget="insert-block"
								ariaHaspopup="menu"
								variant="outline"
								label="Insert"
							/>
							<IDropdownMenu id="insert-block">
								<IDropdownMenuItem>Image</IDropdownMenuItem>
								<IDropdownMenuItem>Table</IDropdownMenuItem>
								<IDropdownMenuItem>Code block</IDropdownMenuItem>
							</IDropdownMenu>
						</>
					),
					actions: () => (
						<IButton
							label="Done"
							onClick={() => {
								open.value = false;
							}}
						/>
					),
				}}
			</IDialog>
		</div>
	);
}
