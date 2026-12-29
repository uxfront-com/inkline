import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IToggleGroup from "../../toggle-group/styled/IToggleGroup.uf.tsx";
import IToolbar from "../styled/IToolbar.uf.tsx";
import IToolbarSeparator from "../styled/IToolbarSeparator.uf.tsx";
import { styles } from "./content";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The bar and the group have no edge, so a dashed outline draws each one, 8px and 4px
// out. The bar starts `2.5rem` in, and the button is `5rem` wide, so with the `0.5rem` gap the
// separator is `8rem` in and the group starts `8.5rem` in.
/**
 * The parts of a toolbar with a button and a Toggle Group. The dashed lines stand for the toolbar and
 * the group, which have no edge people see. The Toolbar draws no focus ring: each tool draws its own.
 *
 * 1. **Toolbar** — The root, a `<div>` with the name and the role. It lays the tools out, with no background and no border.
 * 2. **Tool** — Any control the Toolbar supports, as it is, like a Button.
 * 3. **Separator** — Optional. A line between tools, across the way the bar runs, and never a place focus stops.
 * 4. **Group** — Optional. Tools that belong together, in a component that names them, like a Toggle Group or a Field Group.
 *
 * @category Components/Actions/Toolbar
 */
export default function ToolbarAnatomy() {
	const marks = ref<Array<string>>(["bold"]);
	return (
		<div
			inert
			class="_position:relative _display:flex _padding-y:[3rem] _padding-inline-start:[2.5rem] _padding-inline-end:[1rem]"
		>
			<IToolbar
				label="Text formatting"
				class="_outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[8px]"
			>
				<IButton variant="outline" label="Undo" class="_width:[5rem]" />
				<IToolbarSeparator />
				<IToggleGroup
					label="Text style"
					multiple={true}
					options={styles}
					v-model:value={marks.value}
					class="_outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[4px]"
				/>
			</IToolbar>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[50%] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[5rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[8rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[10rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[0] _height:[calc(1.25rem_-_4px)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
