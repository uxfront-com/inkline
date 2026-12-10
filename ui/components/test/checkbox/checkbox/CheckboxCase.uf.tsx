// A harness parent: it binds the control's `checked` model to its own state, shows that state, and
// emits `change` whenever that state changes, so a spec can tell a write from no write. With
// `attributes`, it renders an unlabelled control named and described by the declared props. With
// `parent`, it renders a "Select all" button, the parent's own change of the state. With `invalid`,
// it renders an invalid box described by its error message, beside a valid one. With `form`, it
// renders a form with a bound box that has a `value`, and an unbound one that has none. With
// `sizes`, it renders a box at each size. With `rest`, it passes a bound box attributes, a class, a
// style, a `click` listener and a ref, and a read-only box a `click` listener, and emits `native`
// for each click those listeners hear. React's target can't pass a `change` listener through to a
// component yet (UF1002), so `ui/react` and `ui/solid` test a consumer's `onChange` on their builds. With `mixed`, a button sets and clears `indeterminate`.
// With `contract`, it renders the Open Components contract's own example, a required "terms" box
// that's invalid and described by its error, labelled by its slot, and nothing around it.
import { defineEmits, ref, useTemplateRef, watch } from "@uxfront/unframework";

import ICheckbox from "../../../src/components/checkbox/styled/ICheckbox.uf.tsx";

export default function CheckboxCase({
	initial = false,
	disabled = false,
	readonly = false,
	required = false,
	indeterminate = false,
	attributes = false,
	parent = false,
	invalid = false,
	form = false,
	sizes = false,
	rest = false,
	mixed = false,
	contract = false,
}: {
	initial?: boolean;
	disabled?: boolean;
	readonly?: boolean;
	required?: boolean;
	indeterminate?: boolean;
	attributes?: boolean;
	parent?: boolean;
	invalid?: boolean;
	form?: boolean;
	sizes?: boolean;
	rest?: boolean;
	mixed?: boolean;
	contract?: boolean;
}) {
	const emit = defineEmits<{ change: [checked: boolean]; native: [event: string] }>();
	const checked = ref(initial);
	const locked = ref(true);
	const partial = ref(indeterminate);
	const box = useTemplateRef<HTMLInputElement>();
	watch(
		() => checked.value,
		(value) => emit("change", value),
	);

	return (
		<>
			{contract ? (
				<ICheckbox name="terms" required={true} ariaInvalid={true} ariaDescribedby="terms-error">
					I agree to the terms
				</ICheckbox>
			) : invalid ? (
				<div>
					<ICheckbox
						label="I agree to the terms"
						ariaInvalid={true}
						ariaDescribedby="terms-error"
					/>
					<p id="terms-error">Agree to the terms to create an account</p>
					<ICheckbox label="Remember me" ariaInvalid={false} />
				</div>
			) : form ? (
				<form aria-label="Sign up">
					<ICheckbox
						label="Updates"
						name="updates"
						value="weekly"
						v-model:checked={checked.value}
					/>
					<ICheckbox label="Remember me" name="remember" />
				</form>
			) : sizes ? (
				<div>
					<ICheckbox label="Extra small" size="xs" />
					<ICheckbox label="Small" size="sm" />
					<ICheckbox label="Medium" />
					<ICheckbox label="Large" size="lg" />
					<ICheckbox label="Extra large" size="xl" />
				</div>
			) : rest ? (
				<div>
					<ICheckbox
						ref={box}
						label="Remember me"
						data-test="remember"
						title="Keeps you signed in"
						class="wide"
						style="margin-top: 4px"
						onClick={(event: MouseEvent) =>
							emit("native", `click on ${(event.currentTarget as Element).localName}`)
						}
						v-model:checked={checked.value}
					/>
					<ICheckbox
						label="Locked"
						readonly={true}
						onClick={(event: MouseEvent) =>
							emit("native", `locked click on ${(event.currentTarget as Element).localName}`)
						}
						v-model:checked={locked.value}
					/>
					<output>{checked.value ? "on" : "off"}</output>
					<button type="button" onClick={() => box.value?.focus()}>
						Focus the box
					</button>
				</div>
			) : mixed ? (
				<div>
					<ICheckbox
						label="Select all"
						indeterminate={partial.value}
						v-model:checked={checked.value}
					/>
					<button type="button" onClick={() => (partial.value = !partial.value)}>
						Toggle mixed
					</button>
				</div>
			) : attributes ? (
				<div>
					<ICheckbox
						ariaLabel="Accept the terms"
						ariaDescribedby="terms-hint"
						v-model:checked={checked.value}
					/>
					<p id="terms-hint">You can withdraw at any time.</p>
				</div>
			) : (
				<div>
					<ICheckbox
						label="Accept"
						name="terms"
						color="dark"
						size="lg"
						disabled={disabled}
						readonly={readonly}
						required={required}
						indeterminate={indeterminate}
						v-model:checked={checked.value}
					/>
					<ICheckbox label="Overridden">From the slot</ICheckbox>
					<output>{checked.value ? "on" : "off"}</output>
					{parent && (
						<button type="button" onClick={() => (checked.value = !checked.value)}>
							Select all
						</button>
					)}
				</div>
			)}
		</>
	);
}
