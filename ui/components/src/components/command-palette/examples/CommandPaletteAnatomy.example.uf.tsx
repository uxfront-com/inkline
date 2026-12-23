import "virtual:styleframe.css";
import "./CommandPaletteAnatomy.css";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import type { CommandGroup } from "../types.ts";
import { commandIcons } from "./commands";

const commands: Array<CommandGroup> = [
	{
		label: "Project",
		commands: [
			{ value: "new", label: "New project", shortcut: "⌘N" },
			{ value: "duplicate", label: "Duplicate project" },
		],
	},
];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. An open palette would cover the page around an embed and take its focus, so this one
// stays closed, and two classes show it in place. The stage draws the backdrop, in the color
// `createOverlayRecipes.ts` gives it.
//
// The panel keeps `1rem` free on each side of the stage's padding, so it starts `2.5rem` in. Each line
// is white over the backdrop, then takes the text's color over the panel. The markers are placed from
// the stage's top, on the middle of the part they name.
/**
 * The parts of a command palette, as it opens.
 *
 * 1. **Panel** — The Dialog, a `<dialog>` in the top layer. It opens near the top of the screen, over a page people can't reach until it closes.
 * 2. **Title** — The heading that names the palette. On a command's own page, it's the command's name.
 * 3. **Close button** — The Dialog's, for people with no `Escape` key.
 * 4. **Text field** — An `<input>` with the `combobox` role. Focus stays in it as the highlight moves.
 * 5. **List** — The `listbox` under the text field. It's the only part that scrolls.
 * 6. **Group name** — Optional. A heading for a group of commands.
 * 7. **Command** — One thing people can run. The highlighted one is what `Enter` runs.
 * 8. **Icon** — Optional, in the `icon` slot. A picture before the name, hidden from assistive technologies.
 * 9. **Shortcut** — Optional. The keys that run the command without the palette.
 *
 * @category Components/Overlays/Command Palette
 */
export default function CommandPaletteAnatomy() {
	return (
		<div
			inert
			class="_position:relative _width:[32rem] _max-width:[100%] _padding-y:[2.5rem] _padding-x:[1.5rem] _background-color:[#000000bf]"
		>
			<ICommandPalette
				id="anatomy"
				class="anatomy-palette _display:flex _position:static"
				placeholder="Type a command"
				openShortcut=""
				commands={commands}
			>
				{{
					icon: (scope) => (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d={commandIcons[scope.command.value]} />
						</svg>
					),
				}}
			</ICommandPalette>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:white" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[4.25rem] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[4.25rem] _inset-inline-end:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[8rem] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _top:[10.5rem] _inset-inline-end:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _top:[10.5rem] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="7"
				class="_position:absolute _top:[14.75rem] _inset-inline-end:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					7
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="8"
				class="_position:absolute _top:[12.5rem] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					8
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="9"
				class="_position:absolute _top:[12.5rem] _inset-inline-end:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					9
				</span>
			</span>
		</div>
	);
}
