import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITextarea from "../styled/ITextarea.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The field's border and padding add `11px` around its text, so the lines to the
// control and the count end `1.25rem + 11px` from the numbers. A bracket value can't hold a `+`,
// so a sum is added up.
/**
 * The parts of a large textarea with a limit, so it shows its count. The resize handle is the
 * browser's, drawn in the control's corner, so it isn't an element of its own.
 *
 * 1. **Root** — The `<div>` that draws the field: its border, background and padding.
 * 2. **Control** — The native `<textarea>`, with the browser's resize handle in its corner.
 * 3. **Count** — How many characters are left, or how many too many, shown when the textarea has a `limit`.
 * 4. **Focus ring** — The outline the root draws while the control has focus.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaAnatomy() {
	const bio = ref("Mathematician and writer.");
	return (
		<div
			inert
			class="_position:relative _display:flex _padding-y:[3rem] _padding-x:[2.5rem] _font-size:md"
		>
			<ITextarea
				id="anatomy-bio"
				size="lg"
				ariaLabel="Bio"
				limit={160}
				class="_width:[13rem]"
				v-model:value={bio.value}
			/>
			{/* The focus ring, drawn around the root as `createFieldRecipe.ts:444-449` draws it on
			    `:focus-within`: 2px solid `@color.focus`, 2px outside the border. */}
			<span
				aria-hidden="true"
				class="_position:absolute _top:[3rem] _inset-inline-end:[2.5rem] _bottom:[3rem] _inset-inline-start:[2.5rem] _border-radius:md _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
			/>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[1.9375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _bottom:[0.5rem] _inset-inline-end:[5.4375rem] _margin-inline-end:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[1.9375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[5.5rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[calc(1.25rem_-_3px)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
			</span>
		</div>
	);
}
