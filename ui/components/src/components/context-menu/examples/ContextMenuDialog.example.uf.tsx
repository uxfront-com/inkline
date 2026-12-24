import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDialog from "../../dialog/styled/IDialog.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import ITooltip from "../../tooltip/styled/ITooltip.uf.tsx";
import IContextMenu from "../styled/IContextMenu.uf.tsx";

// The menu is rendered inside the dialog, or the dialog would make it inert. The frame around an embed
// is as tall as its content, and the dialog opens inside it, so the example has a height of its own.
/**
 * Files in a Dialog, with their menu inside it too. The first `Escape` closes only the menu, and leaves
 * focus on the file's button.
 *
 * @category Components/Overlays/Context Menu
 */
export default function ContextMenuDialog() {
	const files = ["logo.svg", "cover.png"];
	const open = ref(false);
	const file = ref("");
	const ran = ref("");
	const run = (action: string, name: string) => {
		ran.value = `You ran ${action} on ${name}`;
	};

	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[26rem]">
			<IButton
				label="Attached files"
				onClick={() => {
					open.value = true;
				}}
			/>
			<IDialog
				id="attached"
				title="Attached files"
				open={open.value}
				onClose={() => {
					open.value = false;
				}}
			>
				{{
					default: () => (
						<>
							<ul
								id="attached-files"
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
											id={`attached-actions-${index}-trigger`}
											popovertarget={`attached-actions-${index}`}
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
											trigger={`attached-actions-${index}-trigger`}
											type="label"
											label={`More actions for ${name}`}
										/>
										<IDropdownMenu id={`attached-actions-${index}`}>
											<IDropdownMenuItem onSelect={() => run("Rename", name)}>
												Rename
											</IDropdownMenuItem>
											<IDropdownMenuItem onSelect={() => run("Replace", name)}>
												Replace
											</IDropdownMenuItem>
										</IDropdownMenu>
									</li>
								))}
							</ul>
							<IContextMenu
								id="attached-menu"
								area="attached-files"
								label="File actions"
								onOpen={(value: string) => {
									file.value = value;
								}}
							>
								<IDropdownMenuItem onSelect={() => run("Rename", file.value)}>
									Rename
								</IDropdownMenuItem>
								<IDropdownMenuItem onSelect={() => run("Replace", file.value)}>
									Replace
								</IDropdownMenuItem>
							</IContextMenu>
							<p
								role="status"
								class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak"
							>
								{ran.value}
							</p>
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
