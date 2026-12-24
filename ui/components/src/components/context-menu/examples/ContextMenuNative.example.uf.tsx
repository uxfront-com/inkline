import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuSeparator from "../../dropdown-menu/styled/IDropdownMenuSeparator.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import ITooltip from "../../tooltip/styled/ITooltip.uf.tsx";
import IContextMenu from "../styled/IContextMenu.uf.tsx";

// Room below the last row, so a menu fits in a small frame too.
/**
 * Rows with a link, a text field and text to select, to see where the browser's own menu stays: on the
 * field, on a word you've selected, and with `Shift` held. On a link, the menu has "Open in new tab" and
 * "Copy link", which it takes the place of.
 *
 * @category Components/Overlays/Context Menu
 */
export default function ContextMenuNative() {
	const pages = [
		{ id: "guidelines", name: "Guidelines" },
		{ id: "brand-book", name: "Brand book" },
	];
	const title = ref("Untitled page");
	const opened = ref("");
	const ran = ref("");
	const nameOf = (id: string) => pages.find((page) => page.id === id)?.name ?? title.value;
	const openInNewTab = (id: string) => {
		window.open(`#${id}`, "_blank", "noopener");
		ran.value = `You ran Open in new tab on ${nameOf(id)}`;
	};
	const copyLink = (id: string) => {
		navigator.clipboard.writeText(new URL(`#${id}`, location.href).href).then(
			() => {
				ran.value = `You ran Copy link on ${nameOf(id)}`;
			},
			() => {
				ran.value = "Your browser didn't let this page copy the link";
			},
		);
	};
	const rename = (id: string) => {
		ran.value = `You ran Rename on ${nameOf(id)}`;
	};

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:sm _padding-bottom:[10rem]">
			<ul
				id="native-pages"
				class="_box-sizing:[border-box] _width:full _max-width:[28rem] _margin:0 _padding:0 _list-style:none"
			>
				{pages.map((page) => (
					<li
						key={page.id}
						data-context-value={page.id}
						class="_display:flex _align-items:center _gap:sm _box-sizing:[border-box] _min-height:[2.75rem] _padding-inline:[0.75rem] _padding-block:[0.25rem] _border-radius:md _font-size:sm"
					>
						<span class="_flex-grow:[1] _min-width:[0]">
							<a href={`#${page.id}`} class="_color:text _text-decoration:underline">
								{page.name}
							</a>{" "}
							<span class="_color:text-weak">Select a word of this text first.</span>
						</span>
						<IButton
							id={`native-actions-${page.id}-trigger`}
							popovertarget={`native-actions-${page.id}`}
							ariaHaspopup="menu"
							variant="ghost"
							size="sm"
							iconOnly={true}
							label={`More actions for ${page.name}`}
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
							trigger={`native-actions-${page.id}-trigger`}
							type="label"
							label={`More actions for ${page.name}`}
						/>
						<IDropdownMenu id={`native-actions-${page.id}`}>
							<IDropdownMenuItem onSelect={() => openInNewTab(page.id)}>
								Open in new tab
							</IDropdownMenuItem>
							<IDropdownMenuItem onSelect={() => copyLink(page.id)}>Copy link</IDropdownMenuItem>
							<IDropdownMenuSeparator />
							<IDropdownMenuItem onSelect={() => rename(page.id)}>Rename</IDropdownMenuItem>
						</IDropdownMenu>
					</li>
				))}
				<li
					data-context-value="draft"
					class="_display:flex _align-items:center _gap:sm _box-sizing:[border-box] _min-height:[2.75rem] _padding-inline:[0.75rem] _padding-block:[0.25rem] _border-radius:md _font-size:sm"
				>
					<label for="native-title">Title</label>
					<div class="_flex-grow:[1] _min-width:[0]">
						<IInput id="native-title" name="title" size="sm" v-model:value={title.value} />
					</div>
					<IButton
						id="native-actions-draft-trigger"
						popovertarget="native-actions-draft"
						ariaHaspopup="menu"
						variant="ghost"
						size="sm"
						iconOnly={true}
						label="More actions for the draft"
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
						trigger="native-actions-draft-trigger"
						type="label"
						label="More actions for the draft"
					/>
					<IDropdownMenu id="native-actions-draft">
						<IDropdownMenuItem onSelect={() => rename("draft")}>Rename</IDropdownMenuItem>
					</IDropdownMenu>
				</li>
			</ul>
			<IContextMenu
				id="native-menu"
				area="native-pages"
				label="Page actions"
				onOpen={(value: string) => {
					opened.value = value;
				}}
			>
				{opened.value === "draft" ? null : (
					<>
						<IDropdownMenuItem onSelect={() => openInNewTab(opened.value)}>
							Open in new tab
						</IDropdownMenuItem>
						<IDropdownMenuItem onSelect={() => copyLink(opened.value)}>Copy link</IDropdownMenuItem>
						<IDropdownMenuSeparator />
					</>
				)}
				<IDropdownMenuItem onSelect={() => rename(opened.value)}>Rename</IDropdownMenuItem>
			</IContextMenu>
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{ran.value}
			</p>
		</div>
	);
}
