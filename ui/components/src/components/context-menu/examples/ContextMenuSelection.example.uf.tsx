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
 * Four files, three of them selected. The menu acts on all three when it's opened on one of them, and
 * says how many. On the other file, it acts on that one alone.
 *
 * @category Components/Overlays/Context Menu
 */
export default function ContextMenuSelection() {
	const files = ["report.pdf", "budget.xlsx", "photo.jpg", "notes.txt"];
	const selected = ref(["report.pdf", "budget.xlsx", "photo.jpg"]);
	const opened = ref("");
	const ran = ref("");
	const targets = (file: string) => (selected.value.includes(file) ? selected.value : [file]);
	const count = (file: string) =>
		targets(file).length === 1 ? "file" : `${targets(file).length} files`;
	const run = (action: string, file: string) => {
		ran.value = `You ran ${action} on ${targets(file).join(", ")}`;
	};

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:sm _padding-bottom:[8rem]">
			<ul
				id="selection-files"
				class="_box-sizing:[border-box] _width:full _max-width:[24rem] _margin:0 _padding:0 _list-style:none"
			>
				{files.map((file, index) => (
					<li
						key={file}
						data-context-value={file}
						class="_display:flex _align-items:center _gap:sm _box-sizing:[border-box] _min-height:[2.75rem] _padding-inline:[0.75rem] _padding-block:[0.25rem] _border-radius:md _font-size:sm"
					>
						<label class="_display:flex _flex-grow:[1] _align-items:center _gap:sm _min-width:[0]">
							<input type="checkbox" value={file} v-model={selected.value} />
							{file}
						</label>
						<IButton
							id={`selection-actions-${index}-trigger`}
							popovertarget={`selection-actions-${index}`}
							ariaHaspopup="menu"
							variant="ghost"
							size="sm"
							iconOnly={true}
							label={`More actions for ${file}`}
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
							trigger={`selection-actions-${index}-trigger`}
							type="label"
							label={`More actions for ${file}`}
						/>
						<IDropdownMenu id={`selection-actions-${index}`}>
							<IDropdownMenuItem onSelect={() => run("Move", file)}>
								Move {count(file)}
							</IDropdownMenuItem>
							<IDropdownMenuSeparator />
							<IDropdownMenuItem destructive={true} onSelect={() => run("Delete", file)}>
								Delete {count(file)}
							</IDropdownMenuItem>
						</IDropdownMenu>
					</li>
				))}
			</ul>
			<IContextMenu
				id="selection-menu"
				area="selection-files"
				label="File actions"
				onOpen={(value: string) => {
					opened.value = value;
				}}
			>
				<IDropdownMenuItem onSelect={() => run("Move", opened.value)}>
					Move {count(opened.value)}
				</IDropdownMenuItem>
				<IDropdownMenuSeparator />
				<IDropdownMenuItem destructive={true} onSelect={() => run("Delete", opened.value)}>
					Delete {count(opened.value)}
				</IDropdownMenuItem>
			</IContextMenu>
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{ran.value}
			</p>
		</div>
	);
}
