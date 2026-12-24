// A harness parent for the headless menu, with no recipe, over the Dropdown Menu's headless items:
//
// - `default`: a thing with a button, and a menu with an item, a separator and a checkbox item.
// - `alone`: a menu whose area isn't in the page, with an item that has no text.
import { defineEmits } from "@uxfront/unframework";

import IContextMenuBase from "../../../src/components/context-menu/headless/IContextMenuBase.uf.tsx";
import IDropdownMenuCheckboxItemBase from "../../../src/components/dropdown-menu/headless/IDropdownMenuCheckboxItemBase.uf.tsx";
import IDropdownMenuItemBase from "../../../src/components/dropdown-menu/headless/IDropdownMenuItemBase.uf.tsx";
import IDropdownMenuSeparatorBase from "../../../src/components/dropdown-menu/headless/IDropdownMenuSeparatorBase.uf.tsx";

export interface ContextMenuBaseCaseProps {
	scenario?: "default" | "alone";
}

export default function ContextMenuBaseCase({ scenario = "default" }: ContextMenuBaseCaseProps) {
	const emit = defineEmits<{ open: [value: string]; close: [reason: string]; select: [] }>();

	return (
		<div style="padding: 200px 320px">
			{scenario === "default" ? (
				<div id="files">
					<p data-context-value="report">
						<button type="button" id="report">
							report
						</button>
					</p>
				</div>
			) : null}
			<IContextMenuBase
				id="file-menu"
				area="files"
				label="File actions"
				onOpen={(value: string) => emit("open", value)}
				onClose={(reason: string) => emit("close", reason)}
			>
				{scenario === "alone" ? (
					<IDropdownMenuItemBase> </IDropdownMenuItemBase>
				) : (
					<>
						<IDropdownMenuItemBase shortcut="⌘O" onSelect={() => emit("select")}>
							Open
						</IDropdownMenuItemBase>
						<IDropdownMenuSeparatorBase />
						<IDropdownMenuCheckboxItemBase>Show grid</IDropdownMenuCheckboxItemBase>
					</>
				)}
			</IContextMenuBase>
		</div>
	);
}
