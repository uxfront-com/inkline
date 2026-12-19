// A harness parent. Each `scenario` renders a different set, with room around it for a menu on every
// side, and `Before` and `After` buttons around it:
//
// - `default`: an Actions button and its menu: Edit with an icon and a shortcut, Duplicate with a
//   shortcut, a disabled Archive, a separator and a destructive Delete file.
// - `checkable`: a checkbox item, and a Sort by radio group, each bound.
// - `unbound`: the same, with no binding.
// - `grouped`: a group with a heading, the separator, and a group with none.
// - `attributes`: the default menu with a class, a test id and a listener on the menu, and an `id`
//   on each kind of item.
// - `tooltip`: an icon-only More actions button, with its Tooltip.
// - `dialog`: the menu in an open `IDialog`, which closes on an `Escape` nothing else took.
// - `long`: twenty items, more than fit a small screen.
// - `named`: a trigger with an `id` of its own.
// - `driven`: the default menu, with buttons of the page's own that set `open` and `placement`.
//
// It emits `close` as the menu does, `openChange` as `open` changes, `select` with the name of the
// item that ran, where focus was and whether the menu was open as it ran, `checkedChange`,
// `valueChange` and `dialogClose`.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import IDropdownMenu from "../../../src/components/dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuCheckboxItem from "../../../src/components/dropdown-menu/styled/IDropdownMenuCheckboxItem.uf.tsx";
import IDropdownMenuGroup from "../../../src/components/dropdown-menu/styled/IDropdownMenuGroup.uf.tsx";
import IDropdownMenuItem from "../../../src/components/dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuRadioGroup from "../../../src/components/dropdown-menu/styled/IDropdownMenuRadioGroup.uf.tsx";
import IDropdownMenuRadioItem from "../../../src/components/dropdown-menu/styled/IDropdownMenuRadioItem.uf.tsx";
import IDropdownMenuSeparator from "../../../src/components/dropdown-menu/styled/IDropdownMenuSeparator.uf.tsx";
import type { DropdownMenuProps } from "../../../src/components/dropdown-menu/types.ts";
import ITooltip from "../../../src/components/tooltip/styled/ITooltip.uf.tsx";

export interface DropdownMenuCaseProps extends Partial<Omit<DropdownMenuProps, "id">> {
	scenario?:
		| "default"
		| "checkable"
		| "unbound"
		| "grouped"
		| "attributes"
		| "tooltip"
		| "dialog"
		| "long"
		| "named"
		| "driven";
	open?: boolean;
	/** Whether the menu is in the page. */
	shown?: boolean;
}

export default function DropdownMenuCase({
	scenario = "default",
	placement,
	color,
	variant,
	size,
	open = false,
	shown = true,
}: DropdownMenuCaseProps) {
	const emit = defineEmits<{
		close: [reason: string];
		openChange: [open: boolean];
		select: [name: string, focused: string, open: boolean];
		checkedChange: [checked: boolean];
		valueChange: [value: string];
		heard: [];
		dialogClose: [reason: string];
	}>();
	const dialogOpen = ref(scenario === "dialog");
	// Where focus is and whether a menu is open, as an item's `select` fires.
	const ran = (name: string) => {
		emit(
			"select",
			name,
			document.activeElement?.id ?? "",
			document.querySelector('[role="menu"]:popover-open') !== null,
		);
	};
	const model = ref(open);
	const side = ref<"top" | "bottom" | "start" | "end">("bottom");
	const archived = ref(false);
	const sort = ref("name");

	watch(
		() => open,
		(next) => {
			model.value = next;
		},
	);
	watch(
		() => model.value,
		(next) => emit("openChange", next),
	);
	watch(
		() => archived.value,
		(next) => emit("checkedChange", next),
	);
	watch(
		() => sort.value,
		(next) => emit("valueChange", next),
	);

	return (
		<div style="padding: 200px 320px">
			<IButton id="before" label="Before" />
			{scenario === "default" ? (
				<>
					<IButton id="trigger" popovertarget="file-actions" ariaHaspopup="menu" label="Actions" />
					{shown ? (
						<IDropdownMenu
							id="file-actions"
							placement={placement}
							color={color}
							variant={variant}
							size={size}
							v-model:open={model.value}
							onClose={(reason: string) => emit("close", reason)}
						>
							<IDropdownMenuItem shortcut="⌘E" onSelect={() => ran("edit")}>
								{{
									default: () => <>Edit</>,
									leading: () => (
										<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
											<path d="M11 2l3 3-8 8H3v-3z" />
										</svg>
									),
								}}
							</IDropdownMenuItem>
							<IDropdownMenuItem shortcut="⌘D" onSelect={() => ran("duplicate")}>
								Duplicate
							</IDropdownMenuItem>
							<IDropdownMenuItem disabled={true} onSelect={() => ran("archive")}>
								Archive
							</IDropdownMenuItem>
							<IDropdownMenuSeparator />
							<IDropdownMenuItem destructive={true} onSelect={() => ran("delete")}>
								Delete file
							</IDropdownMenuItem>
						</IDropdownMenu>
					) : null}
				</>
			) : null}
			{scenario === "checkable" ? (
				<>
					<IButton id="trigger" popovertarget="view-options" ariaHaspopup="menu" label="View" />
					<IDropdownMenu id="view-options" onClose={(reason: string) => emit("close", reason)}>
						<IDropdownMenuCheckboxItem
							shortcut="⌘H"
							v-model:checked={archived.value}
							onSelect={() => ran("archived")}
						>
							Show archived
						</IDropdownMenuCheckboxItem>
						<IDropdownMenuSeparator />
						<IDropdownMenuRadioGroup label="Sort by" v-model:value={sort.value}>
							<IDropdownMenuRadioItem value="name" onSelect={() => ran("name")}>
								Name
							</IDropdownMenuRadioItem>
							<IDropdownMenuRadioItem value="date" onSelect={() => ran("date")}>
								Date modified
							</IDropdownMenuRadioItem>
							<IDropdownMenuRadioItem value="size" disabled={true} onSelect={() => ran("size")}>
								Size
							</IDropdownMenuRadioItem>
						</IDropdownMenuRadioGroup>
					</IDropdownMenu>
				</>
			) : null}
			{scenario === "unbound" ? (
				<>
					<IButton id="trigger" popovertarget="view-options" ariaHaspopup="menu" label="View" />
					<IDropdownMenu id="view-options">
						<IDropdownMenuCheckboxItem>Show archived</IDropdownMenuCheckboxItem>
						<IDropdownMenuRadioGroup label="Sort by">
							<IDropdownMenuRadioItem value="name">Name</IDropdownMenuRadioItem>
							<IDropdownMenuRadioItem value="date">Date modified</IDropdownMenuRadioItem>
						</IDropdownMenuRadioGroup>
					</IDropdownMenu>
				</>
			) : null}
			{scenario === "grouped" ? (
				<>
					<IButton id="trigger" popovertarget="file-actions" ariaHaspopup="menu" label="Actions" />
					<IDropdownMenu id="file-actions">
						<IDropdownMenuGroup label="Share with">
							<IDropdownMenuItem>Copy link</IDropdownMenuItem>
							<IDropdownMenuItem>Email</IDropdownMenuItem>
						</IDropdownMenuGroup>
						<IDropdownMenuSeparator />
						<IDropdownMenuGroup>
							<IDropdownMenuItem>Print</IDropdownMenuItem>
						</IDropdownMenuGroup>
					</IDropdownMenu>
				</>
			) : null}
			{scenario === "attributes" ? (
				<>
					<IButton id="trigger" popovertarget="file-actions" ariaHaspopup="menu" label="Actions" />
					<IDropdownMenu
						id="file-actions"
						class="mine"
						data-testid="actions-menu"
						onBeforetoggle={() => emit("heard")}
					>
						<IDropdownMenuItem id="plain-item" class="item-class" data-testid="plain">
							Edit
						</IDropdownMenuItem>
						<IDropdownMenuCheckboxItem id="checkbox-item" data-testid="checkbox">
							Show archived
						</IDropdownMenuCheckboxItem>
						<IDropdownMenuRadioGroup label="Sort by">
							<IDropdownMenuRadioItem id="radio-item" value="name" data-testid="radio">
								Name
							</IDropdownMenuRadioItem>
						</IDropdownMenuRadioGroup>
						<IDropdownMenuSeparator id="separator" />
					</IDropdownMenu>
				</>
			) : null}
			{scenario === "tooltip" ? (
				<>
					<IButton
						id="trigger"
						popovertarget="more-actions"
						ariaHaspopup="menu"
						iconOnly={true}
						label="More actions"
					>
						{{
							leading: () => (
								<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
									<circle cx="3" cy="8" r="1.5" />
									<circle cx="8" cy="8" r="1.5" />
									<circle cx="13" cy="8" r="1.5" />
								</svg>
							),
						}}
					</IButton>
					<ITooltip trigger="trigger" type="label" label="More actions" />
					<IDropdownMenu id="more-actions" onClose={(reason: string) => emit("close", reason)}>
						<IDropdownMenuItem>Rename</IDropdownMenuItem>
						<IDropdownMenuItem>Move</IDropdownMenuItem>
					</IDropdownMenu>
				</>
			) : null}
			{scenario === "dialog" ? (
				<IDialog
					id="share"
					title="Share project"
					open={dialogOpen.value}
					onClose={(reason: string) => {
						emit("dialogClose", reason);
						dialogOpen.value = false;
					}}
				>
					{{
						default: () => (
							<>
								<p id="line">Anyone with the link can view it.</p>
								<IButton
									id="trigger"
									popovertarget="file-actions"
									ariaHaspopup="menu"
									label="Actions"
								/>
								<IDropdownMenu
									id="file-actions"
									onClose={(reason: string) => emit("close", reason)}
								>
									<IDropdownMenuItem>Copy link</IDropdownMenuItem>
									<IDropdownMenuItem>Email</IDropdownMenuItem>
								</IDropdownMenu>
							</>
						),
					}}
				</IDialog>
			) : null}
			{scenario === "long" ? (
				<>
					<IButton id="trigger" popovertarget="long-menu" ariaHaspopup="menu" label="Countries" />
					<IDropdownMenu id="long-menu" placement={placement}>
						{[
							"Austria",
							"Belgium",
							"Croatia",
							"Denmark",
							"Estonia",
							"Finland",
							"Greece",
							"Hungary",
							"Ireland",
							"Italy",
							"Latvia",
							"Lithuania",
							"Malta",
							"Netherlands",
							"Norway",
							"Poland",
							"Portugal",
							"Romania",
							"Spain",
							"Sweden",
						].map((country) => (
							<IDropdownMenuItem key={country}>{country}</IDropdownMenuItem>
						))}
					</IDropdownMenu>
				</>
			) : null}
			{scenario === "named" ? (
				<>
					<IButton
						id="my-trigger"
						popovertarget="file-actions"
						ariaHaspopup="menu"
						label="Actions"
					/>
					<IDropdownMenu id="file-actions">
						<IDropdownMenuItem>Edit</IDropdownMenuItem>
					</IDropdownMenu>
				</>
			) : null}
			{scenario === "driven" ? (
				<>
					<IButton id="trigger" popovertarget="file-actions" ariaHaspopup="menu" label="Actions" />
					<IDropdownMenu
						id="file-actions"
						placement={side.value}
						v-model:open={model.value}
						onClose={(reason: string) => emit("close", reason)}
					>
						<IDropdownMenuItem>Edit</IDropdownMenuItem>
						<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
					</IDropdownMenu>
					<button
						type="button"
						id="set-open"
						onClick={() => {
							model.value = true;
						}}
					>
						Open
					</button>
					<button
						type="button"
						id="set-closed"
						onClick={() => {
							model.value = false;
						}}
					>
						Close
					</button>
					<button
						type="button"
						id="set-top"
						onClick={() => {
							side.value = "top";
						}}
					>
						Place on top
					</button>
				</>
			) : null}
			<IButton id="after" label="After" />
		</div>
	);
}
