import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IColorPicker from "../styled/IColorPicker.uf.tsx";
import type { ColorSwatch } from "../types.ts";

const swatches: Array<ColorSwatch> = [
	{ value: "#3b82f6", label: "Sky" },
	{ value: "#16a34a", label: "Leaf" },
	{ value: "#ea580c", label: "Clay" },
];

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`.
//
// The markers are measured from the `md` size, whose field and swatches are a little taller with touch, so
// each line ends well inside its part. On a narrow screen the square gives way, so the tracks' markers keep
// to the end.
/**
 * The parts of a Color Picker with its panel in the page.
 *
 * 1. **Toggle** — The button that opens the panel, with the color in it. With `inline` or `readonly` it's a `preview`, a picture of the color that nobody can press.
 * 2. **Control** — The text input. Before the script runs, it's the browser's own color field, or a text field that checks hex.
 * 3. **Message** — One line under the field. It shows an example, then the color in words, or what's wrong.
 * 4. **Square** — The saturation from left to right and the brightness from bottom to top, with one thumb.
 * 5. **Hue** — A vertical Slider, from 0 degrees at the top to 360 at the bottom.
 * 6. **Opacity** — A second Slider, there with `alpha`. It's opaque at the top.
 * 7. **Swatches** — Colors of your own to pick with one press. The one that's picked has a frame around it.
 *
 * @requires interactivity
 * @category Components/Forms/Color Picker
 */
export default function ColorPickerAnatomy() {
	const color = ref("#3b82f6");

	return (
		<div
			inert
			class="_box-sizing:[border-box] _width:[22rem] _max-width:[100%] _padding-top:[2.25rem] _padding-bottom:[3.25rem] _padding-x:[2.25rem] _font-size:md"
		>
			<div class="_position:relative">
				<IColorPicker
					id="anatomy"
					ariaLabel="Brand color"
					alpha={true}
					inline={true}
					eyedropper={false}
					swatches={swatches}
					v-model:value={color.value}
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[-2rem] _inset-inline-start:[1.25rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[0] _height:[1.125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[-2rem] _inset-inline-start:[4rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[0] _height:[1.375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[3.53125rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[1.75rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[10.25rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[3.75rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[16.75rem] _inset-inline-start:[min(13.0625rem,_100%_-_3.0625rem)] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[5.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[10.25rem] _margin-top:[-0.625rem] _inset-inline-start:[min(14.875rem,_100%_-_1.25rem)] _width:[3rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _top:[18.5rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[3rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						7
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
