import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";
import type { FormError } from "../types.ts";

const EMAIL_ERROR = "Enter an email address, like name@example.com";

// The diagram pictures the list in the doc comment, so the stage is `inert`, which also keeps the summary
// from taking focus as the page loads, and every marker is `aria-hidden`. The Form starts `3rem` below
// the stage's top. The summary has a `0.75rem` padding and lines `1.5em` tall, so its markers are placed
// from the top. The fields' marker sits in a box around them, and the status's is placed from the bottom,
// so both follow an error that wraps.
/**
 * The parts of a Form after a failed submit. It has the summary and the status in it so you can see both,
 * and yours would show one or the other.
 *
 * 1. **Form** — The root, a `<form>` that lays out what's in it in one column.
 * 2. **Summary** — An Alert at the top, once a submit has failed. It takes focus.
 * 3. **Heading** — Says that something is wrong. It's a real heading.
 * 4. **Errors** — A list. Each one links to its control, and one about the whole form is plain text.
 * 5. **Fields and buttons** — Your own, in the default slot.
 * 6. **Status** — One line at the end that says what happened, like "Invitation sent".
 *
 * @title Anatomy
 * @category Components/Forms/Form
 */
export default function FormAnatomy() {
	const errors = ref<Array<FormError>>([
		{ message: "This event is full" },
		{ name: "email", id: "anatomy-form-email", message: EMAIL_ERROR },
	]);
	const name = ref("Ada");
	const email = ref("ada@");

	return (
		<div
			inert
			class="_position:relative _width:[30rem] _max-width:[100%] _box-sizing:[border-box] _padding-y:[3rem] _padding-x:[2.5rem] _font-size:sm"
		>
			<IForm id="anatomy-form" v-model:errors={errors.value} status="Invitation sent">
				{/* The slot has no box of its own. */}
				<div class="_position:relative _display:flex _flex-direction:column _gap:[1.5rem] _border-radius:md _outline-width:[1px] _outline-style:dashed _outline-color:text-weak _outline-offset:[4px]">
					<IField id="anatomy-form-name" label="Name">
						{{
							default: (control) => (
								<IInput
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
									name="name"
									v-model:value={name.value}
								/>
							),
						}}
					</IField>
					<IField id="anatomy-form-email" label="Email address" error={EMAIL_ERROR}>
						{{
							default: (control) => (
								<IInput
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
									name="email"
									v-model:value={email.value}
								/>
							),
						}}
					</IField>
					<div>
						<IButton color="primary" label="Send invitation" />
					</div>
					<span
						aria-hidden="true"
						data-anatomy="5"
						class="_position:absolute _top:[50%] _margin-top:[-0.625rem] _inset-inline-start:[-2.25rem] _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							5
						</span>
						<span class="_width:[calc(1rem_-_4px)] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					</span>
				</div>
			</IForm>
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
				class="_position:absolute _top:[calc(3.125rem_-_-0.75em)] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[calc(3.125rem_-_-0.75em)] _inset-inline-end:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_width:[3.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[calc(3.125rem_-_-2.25em)] _inset-inline-end:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_width:[3.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _bottom:[calc(2.375rem_-_-0.75em)] _inset-inline-end:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_width:[3.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
			</span>
		</div>
	);
}
