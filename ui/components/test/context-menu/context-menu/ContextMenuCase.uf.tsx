// A harness parent. Each `scenario` renders an area with things in it, and its menu:
//
// - `default`: two files, each with text, a hidden button, a link and a More actions menu of its own.
//   Then a folder, whose own first item, Expand, comes once `open` has fired, a note with nothing to
//   focus, a form, editable text and a space that isn't a thing. `Before` and `After` are outside.
// - `options`: the menu alone, for its look, its attributes and its listeners.
// - `canvas`: an area that is the thing itself.
// - `nested`: a board's columns, with cards in an area of their own.
// - `two`: two areas, each with a menu.
// - `long`: twenty more items, more than fit a small screen.
// - `dialog`: things and their menu in an open `IDialog`, which closes on an `Escape` nothing else took.
// - `late`: a menu whose area and things aren't there until `ready`, and a second area for `area`.
// - `focusable`: a thing in an element that takes focus, which isn't the thing.
//
// It emits `open` and `close` as the menu does, `opening` with whether the menu showed as `open` fired,
// `closing` with whether it still did as `close` fired, `select` with the item that ran, where focus
// was and whether the menu was open as it ran, and `followed` for a click on a link.
import { defineEmits, ref } from "@uxfront/unframework";

import IContextMenu from "../../../src/components/context-menu/styled/IContextMenu.uf.tsx";
import type { ContextMenuProps } from "../../../src/components/context-menu/types.ts";
import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import IDropdownMenu from "../../../src/components/dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuCheckboxItem from "../../../src/components/dropdown-menu/styled/IDropdownMenuCheckboxItem.uf.tsx";
import IDropdownMenuGroup from "../../../src/components/dropdown-menu/styled/IDropdownMenuGroup.uf.tsx";
import IDropdownMenuItem from "../../../src/components/dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuSeparator from "../../../src/components/dropdown-menu/styled/IDropdownMenuSeparator.uf.tsx";

export interface ContextMenuCaseProps extends Partial<
	Pick<ContextMenuProps, "color" | "variant" | "size" | "area">
> {
	scenario?:
		| "default"
		| "options"
		| "canvas"
		| "nested"
		| "two"
		| "long"
		| "dialog"
		| "late"
		| "focusable";
	/** Whether the menu is in the page. */
	shown?: boolean;
	/** Whether the area is in the page, in `late`. */
	ready?: boolean;
}

const FILES = ["report", "photo"];
const MORE = Array.from({ length: 20 }, (_, index) => `Extra ${index + 1}`);

export default function ContextMenuCase({
	scenario = "default",
	color,
	variant,
	size,
	area = "files",
	shown = true,
	ready = false,
}: ContextMenuCaseProps) {
	const emit = defineEmits<{
		open: [value: string];
		opening: [showing: boolean];
		close: [reason: string];
		closing: [showing: boolean];
		select: [name: string, focused: string, open: boolean];
		followed: [];
		heard: [];
		dialogClose: [reason: string];
	}>();
	const thing = ref("");
	const grid = ref(false);
	const dialogOpen = ref(scenario === "dialog");
	const opened = (value: string) => {
		emit("opening", document.querySelector('[role="menu"]:popover-open') !== null);
		emit("open", value);
		thing.value = value;
	};
	const closed = (reason: string) => {
		emit("closing", document.querySelector('[role="menu"]:popover-open') !== null);
		emit("close", reason);
	};
	const ran = (name: string) => {
		emit(
			"select",
			name,
			document.activeElement?.id ?? "",
			document.querySelector('[role="menu"]:popover-open') !== null,
		);
	};

	return (
		<div class="_padding:[6rem_8rem]" style="min-height: 1600px">
			<button type="button" id="before">
				Before
			</button>
			{scenario === "default" ? (
				<ul id="files" data-testid="area">
					{FILES.map((file) => (
						<li key={file} data-context-value={file} id={`${file}-row`}>
							<span id={`${file}-text`}>The {file}</span>{" "}
							<button type="button" hidden>
								Hidden
							</button>
							<a
								href="#followed"
								id={file}
								onClick={(event: MouseEvent) => {
									event.preventDefault();
									emit("followed");
								}}
							>
								{file}
							</a>{" "}
							<button
								type="button"
								id={`${file}-more`}
								popovertarget={`${file}-actions`}
								aria-haspopup="menu"
							>
								More actions for {file}
							</button>
							<IDropdownMenu id={`${file}-actions`}>
								<IDropdownMenuItem>Share</IDropdownMenuItem>
							</IDropdownMenu>
						</li>
					))}
					<li data-context-value="folder" id="folder-row">
						<button type="button" id="folder">
							Folder
						</button>{" "}
						<span id="folder-text">modified yesterday</span>
					</li>
					<li data-context-value="note" id="note">
						Nothing to focus
					</li>
					<li data-context-value="form">
						<input id="name" aria-label="Name" />{" "}
						<input id="pick" type="checkbox" aria-label="Pick" />
					</li>
					<li data-context-value="text">
						<div id="editable" contenteditable="true" style="min-height: 24px" />
					</li>
					<li id="space">Not a thing</li>
				</ul>
			) : null}
			{scenario === "default" && shown ? (
				<IContextMenu
					id="file-menu"
					area="files"
					label="File actions"
					color={color}
					variant={variant}
					size={size}
					onOpen={(value: string) => opened(value)}
					onClose={(reason: string) => closed(reason)}
				>
					{thing.value === "folder" ? (
						<IDropdownMenuItem onSelect={() => ran("expand")}>Expand</IDropdownMenuItem>
					) : null}
					<IDropdownMenuItem shortcut="⌘O" onSelect={() => ran("open")}>
						Open
					</IDropdownMenuItem>
					<IDropdownMenuItem onSelect={() => ran("rename")}>Rename</IDropdownMenuItem>
					<IDropdownMenuGroup label="View">
						<IDropdownMenuCheckboxItem v-model:checked={grid.value}>
							Show grid
						</IDropdownMenuCheckboxItem>
						{grid.value ? <IDropdownMenuItem>Grid size</IDropdownMenuItem> : null}
					</IDropdownMenuGroup>
					<IDropdownMenuSeparator />
					<IDropdownMenuItem destructive={true} onSelect={() => ran("delete")}>
						Delete file
					</IDropdownMenuItem>
				</IContextMenu>
			) : null}

			{scenario === "options" ? (
				<div>
					<div id="files">
						<p data-context-value="report">
							<button type="button" id="report">
								report
							</button>
						</p>
					</div>
					<IContextMenu
						class="my-menu"
						data-testid="menu"
						id="file-menu"
						area="files"
						label="File actions"
						color={color}
						variant={variant}
						size={size}
						onBeforetoggle={() => emit("heard")}
					>
						<IDropdownMenuItem shortcut="⌘O">Open</IDropdownMenuItem>
						<IDropdownMenuItem destructive={true}>Delete file</IDropdownMenuItem>
					</IContextMenu>
				</div>
			) : null}

			{scenario === "canvas" ? (
				<div>
					<div id="canvas" data-context-value="drawing" tabindex="0" style="height: 200px" />
					<IContextMenu
						id="canvas-menu"
						area="canvas"
						label="Canvas"
						onOpen={(value: string) => opened(value)}
					>
						<IDropdownMenuItem>Paste</IDropdownMenuItem>
					</IContextMenu>
				</div>
			) : null}

			{scenario === "nested" ? (
				<div>
					<div id="board">
						<div data-context-value="todo">
							<button type="button" id="column">
								To do
							</button>
							<div id="cards">
								<p data-context-value="card">
									<button type="button" id="card">
										Card
									</button>
								</p>
								<p id="gap">Between the cards</p>
							</div>
						</div>
					</div>
					<IContextMenu
						id="board-menu"
						area="board"
						label="Column actions"
						onOpen={(value: string) => opened(value)}
					>
						<IDropdownMenuItem>Add a card</IDropdownMenuItem>
					</IContextMenu>
					<IContextMenu
						id="card-menu"
						area="cards"
						label="Card actions"
						onOpen={(value: string) => opened(value)}
					>
						<IDropdownMenuItem>Open</IDropdownMenuItem>
					</IContextMenu>
				</div>
			) : null}

			{scenario === "two" ? (
				<div>
					<p id="second-area" data-context-value="plain">
						Nothing to focus
					</p>
					<IContextMenu
						id="second-menu"
						area="second-area"
						label="Second"
						onClose={(reason: string) => closed(reason)}
					>
						<IDropdownMenuItem>Copy</IDropdownMenuItem>
					</IContextMenu>
					<p id="first-area" data-context-value="link">
						<button type="button" id="first">
							First
						</button>
					</p>
					<IContextMenu
						id="first-menu"
						area="first-area"
						label="First"
						onClose={(reason: string) => closed(reason)}
					>
						<IDropdownMenuItem>Open</IDropdownMenuItem>
					</IContextMenu>
				</div>
			) : null}

			{scenario === "long" ? (
				<div>
					<div id="files" data-context-value="report">
						<button type="button" id="report">
							report
						</button>
					</div>
					<IContextMenu id="file-menu" area="files" label="File actions">
						<IDropdownMenuItem>Open</IDropdownMenuItem>
						{MORE.map((name) => (
							<IDropdownMenuItem key={name}>{name}</IDropdownMenuItem>
						))}
					</IContextMenu>
				</div>
			) : null}

			{scenario === "dialog" ? (
				<IDialog
					id="files-dialog"
					title="Files"
					open={dialogOpen.value}
					onClose={(reason: string) => {
						dialogOpen.value = false;
						emit("dialogClose", reason);
					}}
				>
					{{
						default: () => (
							<>
								<p id="files" data-context-value="report">
									<button type="button" id="report">
										report
									</button>
								</p>
								<button type="button" id="elsewhere">
									Elsewhere
								</button>
								<IContextMenu
									id="file-menu"
									area="files"
									label="File actions"
									onClose={(reason: string) => closed(reason)}
								>
									<IDropdownMenuItem>Open</IDropdownMenuItem>
								</IContextMenu>
							</>
						),
					}}
				</IDialog>
			) : null}

			{scenario === "late" ? (
				<div>
					<IContextMenu
						id="file-menu"
						area={area}
						label="File actions"
						onOpen={(value: string) => opened(value)}
					>
						<IDropdownMenuItem>Open</IDropdownMenuItem>
					</IContextMenu>
					{ready ? (
						<div>
							<div id="files">
								<p data-context-value="report">
									<button type="button" id="report">
										report
									</button>
								</p>
							</div>
							<div id="other">
								<p data-context-value="photo">
									<button type="button" id="photo">
										photo
									</button>
								</p>
							</div>
						</div>
					) : null}
				</div>
			) : null}

			{scenario === "focusable" ? (
				<div>
					<div id="around" tabindex="0">
						<div id="files" data-context-value="report">
							<span id="text">The report</span>{" "}
							<button type="button" id="report">
								report
							</button>
						</div>
					</div>
					<IContextMenu id="file-menu" area="files" label="File actions">
						<IDropdownMenuItem>Open</IDropdownMenuItem>
					</IContextMenu>
				</div>
			) : null}
			<button type="button" id="after">
				After
			</button>
		</div>
	);
}
