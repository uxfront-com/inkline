import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuSeparator from "../../dropdown-menu/styled/IDropdownMenuSeparator.uf.tsx";
import ITooltip from "../../tooltip/styled/ITooltip.uf.tsx";
import IContextMenu from "../styled/IContextMenu.uf.tsx";

// Room below the last file, so a menu fits in a small frame too.
/**
 * A list of files. Right-click one, hold it, or press `Shift+F10` with focus on its button. Each file's
 * More actions button has the same actions, for everyone who doesn't look for a menu there.
 *
 * @category Components/Overlays/Context Menu
 */
export default function ContextMenuPlayground() {
	const files = ["report.pdf", "budget.xlsx", "photo.jpg"];
	const file = ref("");
	const ran = ref("");
	const run = (action: string, name: string) => {
		ran.value = `You ran ${action} on ${name}`;
	};

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:sm _padding-bottom:[10rem]">
			<ul
				id="playground-files"
				class="_box-sizing:[border-box] _width:full _max-width:[24rem] _margin:0 _padding:0 _list-style:none"
			>
				{files.map((name, index) => (
					<li
						key={name}
						data-context-value={name}
						class="_display:flex _align-items:center _gap:sm _box-sizing:[border-box] _min-height:[2.75rem] _padding-inline:[0.75rem] _padding-block:[0.25rem] _border-radius:md _font-size:sm"
					>
						<span class="_flex-grow:[1] _min-width:[0]">{name}</span>
						<IButton
							id={`playground-actions-${index}-trigger`}
							popovertarget={`playground-actions-${index}`}
							ariaHaspopup="menu"
							variant="ghost"
							size="sm"
							iconOnly={true}
							label={`More actions for ${name}`}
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
						<ITooltip
							trigger={`playground-actions-${index}-trigger`}
							type="label"
							label={`More actions for ${name}`}
						/>
						<IDropdownMenu id={`playground-actions-${index}`}>
							<IDropdownMenuItem onSelect={() => run("Rename", name)}>Rename</IDropdownMenuItem>
							<IDropdownMenuItem onSelect={() => run("Duplicate", name)}>
								Duplicate
							</IDropdownMenuItem>
							<IDropdownMenuSeparator />
							<IDropdownMenuItem destructive={true} onSelect={() => run("Delete file", name)}>
								Delete file
							</IDropdownMenuItem>
						</IDropdownMenu>
					</li>
				))}
			</ul>
			<IContextMenu
				id="playground-menu"
				area="playground-files"
				label="File actions"
				onOpen={(value: string) => {
					file.value = value;
				}}
			>
				<IDropdownMenuItem onSelect={() => run("Rename", file.value)}>Rename</IDropdownMenuItem>
				<IDropdownMenuItem onSelect={() => run("Duplicate", file.value)}>
					Duplicate
				</IDropdownMenuItem>
				<IDropdownMenuSeparator />
				<IDropdownMenuItem destructive={true} onSelect={() => run("Delete file", file.value)}>
					Delete file
				</IDropdownMenuItem>
			</IContextMenu>
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{ran.value}
			</p>
		</div>
	);
}
