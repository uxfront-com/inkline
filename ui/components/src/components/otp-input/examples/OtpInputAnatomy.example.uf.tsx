import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IOtpInput from "../styled/IOtpInput.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. A code runs left to right on every page, so the box around the field does too, and a
// marker's place is the same share of the row on any page. The field is `lg`: six cells of 3.5rem and
// five gaps of 1rem, which shrink together on a narrow screen. Each line starts 1.75rem from the cells.
/**
 * The parts of a large OTP Input with half a code in, in two groups of three.
 *
 * 1. **Container** — The root, a `<div>`. It takes your classes and has no border of its own.
 * 2. **Control** — The native `<input>` that holds the whole code. It lies over the cells, and its own text is spaced out so each character lands in one.
 * 3. **Cell** — A box for one character. It's only drawn, so it holds no text and takes no focus.
 * 4. **Group** — A few cells together, with a dash after them. The dash is drawn too, and never part of the code.
 * 5. **Focus ring** — The outline the root draws around the whole row while the control has focus.
 *
 * @category Components/Forms/OTP Input
 */
export default function OtpInputAnatomy() {
	const code = ref("123");
	return (
		<div inert class="_width:full _max-width:[30rem] _padding-y:[3.5rem] _padding-x:[2rem]">
			<div dir="ltr" class="_position:relative _width:full _max-width:[26rem]">
				<IOtpInput size="lg" groupSize={3} ariaLabel="Security code" v-model:value={code.value} />
				{/* The root has no border, so a dashed outline 8px out gives its marker an edge. */}
				<span
					aria-hidden="true"
					class="_position:absolute _inset:[0] _outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[8px]"
				/>
				{/* The focus ring, as `useOtpInputRecipe` draws it on `:focus-visible`: 2px solid
				    `@color.focus`, 2px outside the row. */}
				<span
					aria-hidden="true"
					class="_position:absolute _inset:[0] _border-radius:md _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _bottom:[-3rem] _inset-inline-start:[93.3%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[calc(1.75rem_-_8px)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _bottom:[-3rem] _inset-inline-start:[24%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[2.875rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[-3rem] _inset-inline-start:[6.7%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[2.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[-3rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_width:[0] _height:[3.4375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _bottom:[-3rem] _inset-inline-start:[58.7%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[calc(1.75rem_-_3px)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
				</span>
			</div>
		</div>
	);
}
