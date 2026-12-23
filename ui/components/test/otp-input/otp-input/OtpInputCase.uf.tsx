// A harness parent: it binds the OTP Input's `value` model to its own state, shows that state, and
// emits `input` whenever the model writes it. `complete` goes out with the code and with the bound
// value at that moment. Each `scenario` renders a different set:
//
// - `default`: a "Security code" that takes the state props, between an `aria-describedby` message
//   and two buttons that set the value from the app.
// - `rest`: a "Security code" given attributes, a class, a style, listeners for `input` and `paste`
//   and a ref, which a button focuses. The listeners emit `native`.
// - `uppercase`: a "Recovery code" of letters, whose value the app keeps in capitals.
// - `form`: a form with a bound "Bound", an unbound "Unbound", a disabled "Disabled" and a submit
//   button. The form emits `submit` and cancels it.
// - `rtl`: a "Security code" on a right-to-left part of the page.
// - `aria-label`, `labelledby`: one named by an `ariaLabel` or an `aria-labelledby`.
// - `sizes`: one at each of the three sizes.
import { defineEmits, ref, useTemplateRef, watch } from "@uxfront/unframework";

import IOtpInput from "../../../src/components/otp-input/styled/IOtpInput.uf.tsx";
import type {
	OtpInputCharacters,
	OtpInputLength,
} from "../../../src/components/otp-input/types.ts";

export default function OtpInputCase({
	initial = "",
	length = 6,
	characters = "digits",
	groupSize,
	autocomplete,
	disabled = false,
	readonly = false,
	required = false,
	invalid = false,
	scenario = "default",
}: {
	initial?: string;
	length?: OtpInputLength;
	characters?: OtpInputCharacters;
	groupSize?: number;
	autocomplete?: "one-time-code" | "off";
	disabled?: boolean;
	readonly?: boolean;
	required?: boolean;
	invalid?: boolean;
	scenario?:
		| "default"
		| "rest"
		| "uppercase"
		| "form"
		| "rtl"
		| "aria-label"
		| "labelledby"
		| "sizes";
}) {
	const emit = defineEmits<{
		input: [value: string];
		complete: [code: string, value: string];
		focus: [];
		blur: [];
		native: [event: string];
		submit: [];
	}>();
	const value = ref(initial);
	const old = ref("123456");
	const field = useTemplateRef<HTMLInputElement>();
	watch(
		() => value.value,
		(current) => {
			emit("input", current);
			if (scenario === "uppercase") {
				value.value = current.toUpperCase();
			}
		},
	);

	return (
		<>
			{scenario === "rest" ? (
				<div>
					<label for="rest-code">Security code</label>
					<IOtpInput
						ref={field}
						id="rest-code"
						data-test="code"
						title="Your code"
						class="wide"
						style="margin-top: 4px"
						onInput={(event: Event) =>
							emit("native", `input on ${(event.currentTarget as HTMLElement).localName}`)
						}
						onPaste={(event: Event) => emit("native", `paste ${event.defaultPrevented}`)}
						v-model:value={value.value}
					/>
					<output>{value.value}</output>
					<button type="button" onClick={() => field.value?.focus()}>
						Focus the code
					</button>
				</div>
			) : scenario === "uppercase" ? (
				<div>
					<label for="recovery-code">Recovery code</label>
					<IOtpInput
						id="recovery-code"
						length={8}
						characters="letters-and-digits"
						v-model:value={value.value}
						onComplete={(code: string) => emit("complete", code, value.value)}
					/>
					<output>{value.value}</output>
				</div>
			) : scenario === "form" ? (
				<form
					aria-label="Check your phone"
					onSubmit={(event: SubmitEvent) => {
						event.preventDefault();
						emit("submit");
					}}
				>
					<label for="form-bound">Bound</label>
					<IOtpInput id="form-bound" name="bound" v-model:value={value.value} />
					<label for="form-unbound">Unbound</label>
					<IOtpInput id="form-unbound" name="unbound" />
					<label for="form-disabled">Disabled</label>
					<IOtpInput id="form-disabled" name="disabled" v-model:value={old.value} disabled={true} />
					<button type="submit">Confirm</button>
				</form>
			) : scenario === "rtl" ? (
				<div dir="rtl">
					<label for="rtl-code">Security code</label>
					<IOtpInput id="rtl-code" v-model:value={value.value} />
				</div>
			) : scenario === "aria-label" ? (
				<IOtpInput ariaLabel="Security code" />
			) : scenario === "labelledby" ? (
				<div>
					<p id="code-heading">Security code</p>
					<IOtpInput aria-labelledby="code-heading" />
				</div>
			) : scenario === "sizes" ? (
				<div>
					<IOtpInput ariaLabel="Small" size="sm" />
					<IOtpInput ariaLabel="Medium" />
					<IOtpInput ariaLabel="Large" size="lg" />
				</div>
			) : (
				<div>
					<label for="code">Security code</label>
					<IOtpInput
						id="code"
						name="code"
						length={length}
						characters={characters}
						groupSize={groupSize}
						autocomplete={autocomplete}
						disabled={disabled}
						readonly={readonly}
						required={required}
						ariaInvalid={invalid}
						ariaDescribedby="code-message"
						v-model:value={value.value}
						onComplete={(code: string) => emit("complete", code, value.value)}
						onFocus={() => emit("focus")}
						onBlur={() => emit("blur")}
					/>
					<p id="code-message">Check the message we sent.</p>
					<output>{value.value}</output>
					<button type="button" onClick={() => (value.value = "765-4321")}>
						Set a code
					</button>
					<button type="button" onClick={() => (value.value = "")}>
						Clear
					</button>
				</div>
			)}
		</>
	);
}
