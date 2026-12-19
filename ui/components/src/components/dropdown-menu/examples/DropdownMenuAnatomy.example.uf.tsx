import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../styled/IDropdownMenu.uf.tsx";
import IDropdownMenuCheckboxItem from "../styled/IDropdownMenuCheckboxItem.uf.tsx";
import IDropdownMenuItem from "../styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuRadioGroup from "../styled/IDropdownMenuRadioGroup.uf.tsx";
import IDropdownMenuRadioItem from "../styled/IDropdownMenuRadioItem.uf.tsx";
import IDropdownMenuSeparator from "../styled/IDropdownMenuSeparator.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The menu is open for real. It's `manual`, so a press on the page doesn't close it,
// and focus stays where it is, since nothing in an `inert` stage can take it.
//
// An open menu is in the top layer, over every marker, so each dot and line stays outside its box. The
// menu is 12rem wide, its least width, below the start edge of a trigger that starts 6rem before the
// stage's middle. The dots sit at the stage's two edges, where they fit on a 320px screen too, and each
// one's line reaches the menu's edge on the row it names. A bracket value can't hold a `+`, and
// subtracting a negative length adds it.
/**
 * The parts of a menu that's open below its button, with a checkbox item and a group of radio items.
 *
 * 1. **Trigger** — A Button that opens it with `popovertarget` and `aria-haspopup="menu"`. It's yours, and it looks pressed while the menu is open.
 * 2. **Menu** — A `<div role="menu">` in the top layer, on a filled box with rounded corners, a border and a shadow, lined up with the trigger's start edge. Its items scroll when the screen has no room for them all.
 * 3. **Item** — A `<button role="menuitem">` that runs an action. A checkbox item and a radio item are checked or not.
 * 4. **Mark** — The check or the dot of a checked item, at its start. Every item in a menu with a checkable one keeps room for it, so the labels line up.
 * 5. **Icon** — An optional icon before the label, hidden from assistive technologies.
 * 6. **Label** — The item's text, which names it. It wraps rather than getting cut off.
 * 7. **Shortcut** — An optional key combination at the item's end, which screen readers read as the item's description. Your app handles the keys.
 * 8. **Group label** — The heading that names a group of items, like Sort by. It can't take focus.
 * 9. **Separator** — A line between two groups of items. It can't take focus.
 *
 * @requires interactivity
 * @category Components/Overlays/Dropdown Menu
 */
export default function DropdownMenuAnatomy() {
	const open = ref(true);
	const archived = ref(true);
	const sort = ref("name");

	return (
		<div
			inert
			class="_position:relative _box-sizing:[border-box] _width:full _max-width:[22rem] _height:[20.5rem] _margin-inline:[auto] _padding-top:[0.5rem] _font-size:md"
		>
			<div class="_width:[12rem] _margin-inline:[auto]">
				<IButton popovertarget="anatomy" ariaHaspopup="menu" variant="outline" label="Options" />
				<IDropdownMenu id="anatomy" popover="manual" v-model:open={open.value}>
					<IDropdownMenuItem shortcut="⌘E">
						{{
							default: () => <>Edit</>,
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
									<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
									<path d="m15 5 4 4" />
								</svg>
							),
						}}
					</IDropdownMenuItem>
					<IDropdownMenuItem shortcut="⌘D">
						{{
							default: () => <>Duplicate</>,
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
									<rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
									<path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
								</svg>
							),
						}}
					</IDropdownMenuItem>
					<IDropdownMenuSeparator />
					<IDropdownMenuCheckboxItem v-model:checked={archived.value}>
						Show archived
					</IDropdownMenuCheckboxItem>
					<IDropdownMenuRadioGroup label="Sort by" v-model:value={sort.value}>
						<IDropdownMenuRadioItem value="name">Name</IDropdownMenuRadioItem>
						<IDropdownMenuRadioItem value="date">Date</IDropdownMenuRadioItem>
					</IDropdownMenuRadioGroup>
				</IDropdownMenu>
			</div>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[1.7324rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-6rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[17.5449rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[7.1616rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-6rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[10.043rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-6rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _top:[4.7388rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-6rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _top:[15.875rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-6rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="7"
				class="_position:absolute _top:[4.7388rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-6rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					7
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="8"
				class="_position:absolute _top:[11.8516rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-6rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					8
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="9"
				class="_position:absolute _top:[8.6543rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-6rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					9
				</span>
			</span>
		</div>
	);
}
