import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import ISelect from "../../select/styled/ISelect.uf.tsx";
import IToggleGroup from "../../toggle-group/styled/IToggleGroup.uf.tsx";
import IToolbar from "../styled/IToolbar.uf.tsx";
import IToolbarSeparator from "../styled/IToolbarSeparator.uf.tsx";
import { styles } from "./content";

const fonts = [
	{ value: "sans", label: "Sans" },
	{ value: "serif", label: "Serif" },
	{ value: "mono", label: "Mono" },
];

// Room below the tools, so the list and the menu open on their own side in a small frame too.
/**
 * A Select and a Dropdown Menu among the tools. The arrow keys pass both by without opening them. The
 * down arrow opens the one that has focus, and it has every key while it's open.
 *
 * @requires interactivity
 * @category Components/Actions/Toolbar
 */
export default function ToolbarMenus() {
	const font = ref("sans");
	const marks = ref<Array<string>>(["bold"]);

	return (
		<div class="_padding-bottom:[10rem]">
			<IToolbar label="Text formatting">
				<ISelect
					id="toolbar-font"
					class="_width:[7rem]"
					ariaLabel="Font"
					options={fonts}
					nativeOnTouch={false}
					v-model:value={font.value}
				/>
				<IToolbarSeparator />
				<IToggleGroup
					label="Text style"
					multiple={true}
					options={styles}
					v-model:value={marks.value}
				/>
				<IToolbarSeparator />
				<IButton
					popovertarget="toolbar-insert"
					ariaHaspopup="menu"
					variant="outline"
					label="Insert"
				/>
				<IDropdownMenu id="toolbar-insert">
					<IDropdownMenuItem>Image</IDropdownMenuItem>
					<IDropdownMenuItem>Table</IDropdownMenuItem>
					<IDropdownMenuItem>Divider</IDropdownMenuItem>
				</IDropdownMenu>
			</IToolbar>
		</div>
	);
}
