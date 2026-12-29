import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import INumberInput from "../styled/INumberInput.uf.tsx";

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`.
//
// The markers are measured from the `lg` size: 2.5rem for the field and for each button, 0.875rem before a
// unit, then the message.
/**
 * The parts of a large Number Input, with an error.
 *
 * 1. **Decrease** — The button that steps down, with a `decreaseIcon` slot. It comes with the script.
 * 2. **Leading** — A unit before the number, like a currency. It's hidden from assistive technologies.
 * 3. **Control** — The input people type in. Before the script runs, it's the browser's own number field.
 * 4. **Trailing** — A unit after the number, like "kg". It's hidden too.
 * 5. **Increase** — The button that steps up, with an `increaseIcon` slot.
 * 6. **Message** — The error, in words, under the field. It takes no room while there's nothing to say.
 *
 * @requires interactivity
 * @category Components/Forms/Number Input
 */
export default function NumberInputAnatomy() {
	const price = ref<number | null>(750);

	return (
		<div
			inert
			class="_box-sizing:[border-box] _width:[24.5rem] _max-width:[100%] _padding-top:[2.25rem] _padding-bottom:[0.25rem] _padding-x:[2.25rem] _font-size:md"
		>
			<div class="_position:relative">
				<INumberInput
					id="anatomy"
					ariaLabel="Price, in US dollars"
					size="lg"
					max={500}
					v-model:value={price.value}
				>
					{{ leading: () => <span>$</span>, trailing: () => <span>USD</span> }}
				</INumberInput>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[-2rem] _inset-inline-start:[1.25rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[-2rem] _inset-inline-start:[3.65rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[-2rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[-2rem] _inset-inline-end:[4.35rem] _margin-inline-end:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[-2rem] _inset-inline-end:[1.25rem] _margin-inline-end:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
					<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[3.5rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[1.75rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
