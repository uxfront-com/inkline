import { contextMenuRecipe } from "virtual:styleframe";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IDropdownMenuSeparator from "../../dropdown-menu/styled/IDropdownMenuSeparator.uf.tsx";
import IContextMenuBase from "../headless/IContextMenuBase.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. An open menu is in the top layer, at a place only a script gives it, so this one is
// closed and drawn on the page: the headless menu with the styled one's recipe, but not the class that
// hides it. So Astro shows the diagram too.
//
// The area is 16rem wide, in the middle of the stage. The dots sit at the stage's two edges, where they
// fit on a 320px screen too, and each one's line reaches its part. The area's dot sits above it.
/**
 * The parts of a menu that's open over the second of two files.
 *
 * 1. **Area** — The element that holds the things, which the menu finds by its `id`. It's yours, like a list, a table or a canvas.
 * 2. **Thing** — What the menu is for, like a file, with a `data-context-value`. A ring marks it while the menu is open for it.
 * 3. **More actions button** — A button people can see on each thing, which opens a Dropdown Menu with the same items. It's yours too.
 * 4. **Menu** — A `<div role="menu">` in the top layer, with its corner at the pointer, or under the thing that had focus. Its label names it for screen readers.
 * 5. **Item** — The Dropdown Menu's item, unchanged. Its checkbox items, radio items, groups and separators fit here too.
 *
 * @category Components/Overlays/Context Menu
 */
export default function ContextMenuAnatomy() {
	return (
		<div
			inert
			class="_position:relative _box-sizing:[border-box] _width:full _max-width:[20rem] _height:[18rem] _margin-inline:[auto] _padding-top:[2.25rem] _font-size:md"
		>
			<div
				id="anatomy-area"
				class="_box-sizing:[border-box] _width:[16rem] _height:[15.5rem] _margin-inline:[auto] _padding:[0.5rem] _border-width:[1px] _border-style:[dashed] _border-color:text _border-radius:md"
			>
				<div class="_display:flex _align-items:center _gap:sm _box-sizing:[border-box] _height:[2.75rem] _padding-inline:[0.75rem] _padding-block:[0.25rem] _border-radius:md _font-size:md">
					report.pdf
				</div>
				<div
					data-context-open=""
					class="_display:flex _align-items:center _gap:sm _box-sizing:[border-box] _height:[2.75rem] _padding-inline:[0.75rem] _padding-block:[0.25rem] _border-radius:md _font-size:md"
				>
					<span class="_flex-grow:[1]">photo.jpg</span>
					<IButton variant="ghost" size="sm" iconOnly={true} label="More actions">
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
				</div>
				<div class="_margin-top:[0.25rem] _margin-inline-start:[1rem]">
					<IContextMenuBase
						id="anatomy"
						area="anatomy-area"
						label="File actions"
						class={[
							contextMenuRecipe({ color: "neutral", variant: "solid", size: "md" }),
							"_position:static _margin:0 _box-sizing:[border-box] _width:[12rem]",
						]}
					>
						<IDropdownMenuItem>Rename</IDropdownMenuItem>
						<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
						<IDropdownMenuSeparator />
						<IDropdownMenuItem>Archive</IDropdownMenuItem>
					</IContextMenuBase>
				</div>
			</div>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[0] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[6.9375rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-7.4375rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[6.9375rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-6.75rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[12.5rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-5.5rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _top:[9.9375rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-6.4375rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
