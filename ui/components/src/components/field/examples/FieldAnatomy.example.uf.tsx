import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import IField from "../styled/IField.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. A large Field's parts stack in a column with a `1rem` gap: the label, the hint and the
// error are small text on a `21.5px` line, and the large Input is `47.5px` tall. Each marker at the
// side is centered on its part, measured from the stage's top, `3rem` above the Field, and the
// container's marker comes from above.
/**
 * The parts of a large Field around an Input, with a hint and an error.
 *
 * 1. **Container** — The root `<div>`. It lays out the parts and carries the size. Around a Radio Group it holds only the group, which lays out its own.
 * 2. **Label** — The `<label>` that names the control, linked to it with `for`. A Checkbox and the groups name themselves, so they don't get one.
 * 3. **Hint** — Optional. Help people need before they fill the control in, like the format you expect. It describes the control.
 * 4. **Control** — The one control in the Field. It keeps its own parts, and gets the Field's `id`, description and states through its slot.
 * 5. **Error** — Only there while the control has an error. It says what's wrong and how to fix it, and describes the control too.
 *
 * @title Anatomy
 * @category Components/Forms/Field
 */
export default function FieldAnatomy() {
	const email = ref("ada@");
	return (
		<div
			inert
			class="_position:relative _display:flex _padding-y:[3rem] _padding-x:[2.5rem] _font-size:md"
		>
			<IField
				id="anatomy-email"
				size="lg"
				label="Email address"
				hint="We'll only use it to send your receipt"
				error="Enter a full email address"
				class="_width:[18rem]"
			>
				{{
					default: (control) => (
						<IInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							type="email"
							v-model:value={email.value}
						/>
					),
				}}
			</IField>
			{/* The root's box, which draws no border of its own. */}
			<span
				aria-hidden="true"
				class="_position:absolute _top:[3rem] _inset-inline-end:[2.5rem] _bottom:[3rem] _inset-inline-start:[2.5rem] _border-radius:md _outline-width:[1px] _outline-style:dashed _outline-color:text-weak _outline-offset:[8px]"
			/>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0] _height:[calc(1.25rem_-_8px)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[48.75px] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[86.25px] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[136.75px] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _top:[187.25px] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
