import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISwitch from "../styled/ISwitch.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The stage's font size is the switch's, so a line of the label is `1.5em` tall, and
// the 24px track, centered on it, starts `0.75em - 12px` below the root's top. A bracket value
// can't hold a `+`, so a sum is written as a difference.
/**
 * The parts of a large switch that's on. The track and the thumb are painted on the control, so
 * they aren't elements of their own.
 *
 * 1. **Root** — The `<label>` that holds the control and its text, so a press anywhere on it flips the switch.
 * 2. **Control** — The native `<input type="checkbox" role="switch">`, drawn as the track with the thumb on it.
 * 3. **Label** — The text that names the switch, from `label` or the default slot.
 * 4. **Focus ring** — The outline the control draws when it has keyboard focus.
 *
 * @category Components/Forms/Switch
 */
export default function SwitchAnatomy() {
	const on = ref(true);
	return (
		<div
			inert
			class="_position:relative _display:flex _padding-y:[3rem] _padding-x:[2.5rem] _font-size:md"
		>
			<ISwitch size="lg" label="Airplane mode" v-model:checked={on.value} />
			{/* The root's box, which draws no border of its own. */}
			<span
				aria-hidden="true"
				class="_position:absolute _top:[3rem] _right:[2.5rem] _bottom:[3rem] _left:[2.5rem] _border-radius:md _outline-width:[1px] _outline-style:dashed _outline-color:text-weak _outline-offset:[8px]"
			/>
			{/* The focus ring, drawn around the control as `useSwitchFieldRecipe.ts:65-69` draws it on
			    `:focus-visible`: 2px solid `@color.focus`, 2px outside the track. */}
			<span
				aria-hidden="true"
				class="_position:absolute _top:[calc(3rem_-_(12px_-_0.75em))] _left:[2.5rem] _width:[2.75rem] _height:[1.5rem] _border-radius:full _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
			/>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _left:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.5rem] _left:[3.875rem] _margin-left:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[calc(1.25rem_-_(12px_-_0.75em))] _border-width:[0] _border-left-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[0.5rem] _left:[7.125rem] _margin-left:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-left-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _bottom:[0.5rem] _left:[3.875rem] _margin-left:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[calc(1.25rem_-_(15px_-_0.75em))] _border-width:[0] _border-left-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
			</span>
		</div>
	);
}
