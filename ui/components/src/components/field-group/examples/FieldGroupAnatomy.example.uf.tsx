import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The text and the Input have a fixed width here, so each line knows where its part is.
/**
 * The parts of a field group that joins text, an Input and a Button.
 *
 * 1. **Group** — The root, a `<div>`. It lays the controls out, and has a name when they need one.
 * 2. **Control** — An Input, a Textarea, a Select, a Combobox or a Button. Any number of them, in any order.
 * 3. **Text** — Optional. A few words beside a control, in a `<span data-slot="text">`. A Badge can take its place.
 * 4. **Seam** — Where two controls meet. They share one line, and their corners there are square.
 *
 * @category Components/Forms/Field Group
 */
export default function FieldGroupAnatomy() {
	const address = ref("example.com");
	return (
		<div
			inert
			class="_position:relative _display:flex _padding-y:[3rem] _padding-x:[0.5rem] _font-size:md"
		>
			{/* The group has no border of its own, so a dashed outline 8px out shows where it is. */}
			<IFieldGroup
				label="Site address"
				class="_outline-width:[1px] _outline-style:dashed _outline-color:text-weak _outline-offset:[8px]"
			>
				<span data-slot="text" class="_box-sizing:[border-box] _width:[4.75rem]">
					https://
				</span>
				<div class="_width:[8.25rem]">
					<IInput size="lg" ariaLabel="Site address" v-model:value={address.value} />
				</div>
				<IButton size="lg" variant="outline" label="Copy" />
			</IFieldGroup>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[1.25rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[calc(1.25rem_-_9px)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[9.375rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[2.875rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[calc(13.5rem_-_0.5px)] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
			</span>
		</div>
	);
}
