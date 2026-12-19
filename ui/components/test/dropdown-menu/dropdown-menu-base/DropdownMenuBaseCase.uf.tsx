// A harness parent for the headless parts, with no recipe:
//
// - `default`: a native button with no `id`, and a menu with an item, a checkbox item, a separator and
//   a radio group in a group.
// - `alone`: a menu with no trigger, whose item has no text.
// - `unnamed`: a trigger with no name.
import { defineEmits } from "@uxfront/unframework";

import IDropdownMenuBase from "../../../src/components/dropdown-menu/headless/IDropdownMenuBase.uf.tsx";
import IDropdownMenuCheckboxItemBase from "../../../src/components/dropdown-menu/headless/IDropdownMenuCheckboxItemBase.uf.tsx";
import IDropdownMenuGroupBase from "../../../src/components/dropdown-menu/headless/IDropdownMenuGroupBase.uf.tsx";
import IDropdownMenuItemBase from "../../../src/components/dropdown-menu/headless/IDropdownMenuItemBase.uf.tsx";
import IDropdownMenuRadioGroupBase from "../../../src/components/dropdown-menu/headless/IDropdownMenuRadioGroupBase.uf.tsx";
import IDropdownMenuRadioItemBase from "../../../src/components/dropdown-menu/headless/IDropdownMenuRadioItemBase.uf.tsx";
import IDropdownMenuSeparatorBase from "../../../src/components/dropdown-menu/headless/IDropdownMenuSeparatorBase.uf.tsx";

export interface DropdownMenuBaseCaseProps {
	scenario?: "default" | "alone" | "unnamed";
}

export default function DropdownMenuBaseCase({ scenario = "default" }: DropdownMenuBaseCaseProps) {
	const emit = defineEmits<{ close: [reason: string]; select: [name: string] }>();

	return (
		<div style="padding: 200px 320px">
			{scenario === "default" ? (
				<button type="button" popovertarget="file-actions" aria-haspopup="menu">
					Actions
				</button>
			) : null}
			{scenario === "unnamed" ? (
				<button type="button" popovertarget="file-actions" aria-haspopup="menu" />
			) : null}
			<IDropdownMenuBase id="file-actions" onClose={(reason: string) => emit("close", reason)}>
				{scenario === "alone" ? (
					<IDropdownMenuItemBase> </IDropdownMenuItemBase>
				) : (
					<>
						<IDropdownMenuItemBase shortcut="⌘E" onSelect={() => emit("select", "edit")}>
							Edit
						</IDropdownMenuItemBase>
						<IDropdownMenuCheckboxItemBase onSelect={() => emit("select", "archived")}>
							Show archived
						</IDropdownMenuCheckboxItemBase>
						<IDropdownMenuSeparatorBase />
						<IDropdownMenuGroupBase label="Share with">
							<IDropdownMenuItemBase>Copy link</IDropdownMenuItemBase>
						</IDropdownMenuGroupBase>
						<IDropdownMenuRadioGroupBase label="Sort by">
							<IDropdownMenuRadioItemBase value="name">Name</IDropdownMenuRadioItemBase>
							<IDropdownMenuRadioItemBase value="date">Date modified</IDropdownMenuRadioItemBase>
						</IDropdownMenuRadioGroupBase>
					</>
				)}
			</IDropdownMenuBase>
		</div>
	);
}
