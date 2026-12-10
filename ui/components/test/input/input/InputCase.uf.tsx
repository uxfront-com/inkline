// A harness parent: it binds the control's `value` model to its own state, shows that state, and
// emits `input` whenever the model writes it. Each `scenario` renders a different set:
//
// - `default`: a "Name" wrapped in its label, that takes the state props.
// - `attributes`: an email field and a URL field that take the declared props, and emit `focus` and
//   `blur` with the field's id whenever either control does.
// - `rest`: an input given attributes, a class, a style, an `input` listener and a ref, which a
//   button focuses. The listener emits `native`.
// - `type`: a "Code" whose `type` comes from the `type` prop.
// - `password`: a "Password" with a Show password button in `actions`, which switches its type.
// - `slots`: a search with a leading icon, and a "Price, in US dollars" with `$` leading, `USD`
//   trailing and a Clear button in `actions`, followed by a "Note" field.
// - `invalid`: an "Email address" with `ariaInvalid`, described by its error message, a "Full name"
//   with `ariaInvalid`, a "Username" with `ariaInvalid={false}` and a "Note" with no `ariaInvalid`.
// - `sizes`: an input at each of the five sizes.
// - `form`: a form with a bound "Name", an unbound "Email", a disabled "Draft" and a submit button.
//   The form emits `submit` and cancels it.
// - `press`: an "Amount" with `$` leading and a padding of its own, since a case loads no
//   stylesheet, which emits `focus` and `blur` with its id, alone in a wrapper a test can press at
//   a point of its own.
// - `label`, `aria-label`, `labelledby`: an input named only by a label with text, an `ariaLabel`
//   or an `aria-labelledby`.
// - `contract`: the Open Components contract's own example, an "email" input with an error, and
//   nothing around it.
import { defineEmits, ref, useTemplateRef, watch } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IInput from "../../../src/components/input/styled/IInput.uf.tsx";
import type { InputType } from "../../../src/components/input/types.ts";

export default function InputCase({
	initial = "",
	disabled = false,
	readonly = false,
	attributes = false,
	type = "text",
	scenario = "default",
}: {
	initial?: string;
	disabled?: boolean;
	readonly?: boolean;
	attributes?: boolean;
	type?: InputType;
	scenario?:
		| "default"
		| "rest"
		| "type"
		| "password"
		| "slots"
		| "invalid"
		| "sizes"
		| "form"
		| "press"
		| "label"
		| "aria-label"
		| "labelledby"
		| "contract";
}) {
	const emit = defineEmits<{
		input: [value: string];
		focus: [field: string];
		blur: [field: string];
		native: [event: string];
		submit: [];
	}>();
	const value = ref(initial);
	const shown = ref(false);
	const field = useTemplateRef<HTMLInputElement>();
	watch(
		() => value.value,
		(current) => emit("input", current),
	);

	return (
		<>
			{attributes ? (
				<div>
					<IInput
						type="email"
						required={true}
						autocomplete="email"
						ariaLabel="Email"
						ariaDescribedby="email-hint"
						onFocus={() => emit("focus", "email")}
						onBlur={() => emit("blur", "email")}
					/>
					<IInput
						type="url"
						required={true}
						autocomplete="off"
						ariaLabel="Website"
						ariaDescribedby="website-hint"
						onFocus={() => emit("focus", "website")}
						onBlur={() => emit("blur", "website")}
					/>
					<p id="email-hint">We never share it.</p>
					<p id="website-hint">Starting with https://</p>
				</div>
			) : scenario === "rest" ? (
				<div>
					<label for="rest-email">Email</label>
					<IInput
						ref={field}
						id="rest-email"
						type="email"
						data-test="email"
						title="Your email"
						class="wide"
						style="margin-top: 4px"
						onInput={(event: Event) =>
							emit("native", `input on ${(event.currentTarget as HTMLElement).localName}`)
						}
						v-model:value={value.value}
					/>
					<output>{value.value}</output>
					<button type="button" onClick={() => field.value?.focus()}>
						Focus the input
					</button>
				</div>
			) : scenario === "type" ? (
				<div>
					<label for="type-code">Code</label>
					<IInput id="type-code" type={type} v-model:value={value.value} />
				</div>
			) : scenario === "password" ? (
				<div>
					<label for="password">Password</label>
					<IInput
						id="password"
						type={shown.value ? "text" : "password"}
						autocomplete="current-password"
						v-model:value={value.value}
					>
						{{
							actions: () => (
								<IButton
									label="Show password"
									variant="ghost"
									size="xs"
									iconOnly={true}
									ariaControls="password"
									ariaPressed={shown.value}
									onClick={() => (shown.value = !shown.value)}
								/>
							),
						}}
					</IInput>
				</div>
			) : scenario === "slots" ? (
				<div>
					<IInput type="search" ariaLabel="Search">
						{{
							leading: () => (
								<svg viewBox="0 0 24 24" width="1em" height="1em">
									<circle cx="11" cy="11" r="8" />
								</svg>
							),
						}}
					</IInput>
					<label for="slots-price">Price, in US dollars</label>
					<IInput id="slots-price" v-model:value={value.value}>
						{{
							leading: () => <>$</>,
							trailing: () => <>USD</>,
							actions: () => (
								<IButton
									label="Clear"
									variant="ghost"
									size="xs"
									onClick={() => (value.value = "")}
								/>
							),
						}}
					</IInput>
					<label for="slots-note">Note</label>
					<IInput id="slots-note" />
				</div>
			) : scenario === "invalid" ? (
				<div>
					<label for="invalid-email">Email address</label>
					<IInput
						id="invalid-email"
						type="email"
						ariaInvalid={true}
						ariaDescribedby="invalid-email-error"
					/>
					<p id="invalid-email-error">Enter an email address, like name@example.com</p>
					<label for="invalid-name">Full name</label>
					<IInput id="invalid-name" ariaInvalid={true} />
					<label for="invalid-username">Username</label>
					<IInput id="invalid-username" ariaInvalid={false} />
					<label for="invalid-note">Note</label>
					<IInput id="invalid-note" />
				</div>
			) : scenario === "sizes" ? (
				<div>
					<IInput ariaLabel="Extra small" size="xs" />
					<IInput ariaLabel="Small" size="sm" />
					<IInput ariaLabel="Medium" />
					<IInput ariaLabel="Large" size="lg" />
					<IInput ariaLabel="Extra large" size="xl" />
				</div>
			) : scenario === "form" ? (
				<form
					aria-label="Contact"
					onSubmit={(event: SubmitEvent) => {
						event.preventDefault();
						emit("submit");
					}}
				>
					<label for="form-name">Name</label>
					<IInput id="form-name" name="name" v-model:value={value.value} />
					<label for="form-email">Email</label>
					<IInput id="form-email" name="email" type="email" />
					<label for="form-draft">Draft</label>
					<IInput id="form-draft" name="draft" disabled={true} />
					<button type="submit">Send</button>
				</form>
			) : scenario === "press" ? (
				<div>
					<label for="press-amount">Amount</label>
					<div data-testid="press-field">
						<IInput
							id="press-amount"
							style="padding: 4px"
							onFocus={() => emit("focus", "amount")}
							onBlur={() => emit("blur", "amount")}
						>
							{{ leading: () => <>$</> }}
						</IInput>
					</div>
				</div>
			) : scenario === "label" ? (
				<div>
					<label for="named-label">Name</label>
					<IInput id="named-label" />
				</div>
			) : scenario === "aria-label" ? (
				<IInput type="search" ariaLabel="Search" />
			) : scenario === "labelledby" ? (
				<div>
					<p id="named-heading">Name</p>
					<IInput aria-labelledby="named-heading" />
				</div>
			) : scenario === "contract" ? (
				<IInput
					id="email"
					type="email"
					autocomplete="email"
					ariaInvalid={true}
					ariaDescribedby="email-error"
				/>
			) : (
				<div>
					<label>
						Name
						<IInput
							id="name"
							name="name"
							color="dark"
							size="lg"
							disabled={disabled}
							readonly={readonly}
							v-model:value={value.value}
						/>
					</label>
					<output>{value.value}</output>
				</div>
			)}
		</>
	);
}
