import { nextTick, ref, useTemplateRef, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../styled/IInput.uf.tsx";

/** What an email address looks like: something, an `@`, then a domain with a dot. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns an error message, or an empty string when the address looks right. */
const validate = (value: string): string => {
	if (!value) return "Enter your email address";
	if (!EMAIL.test(value)) {
		return "Enter an email address in the correct format, like name@example.com";
	}
	return "";
};

/**
 * An email address that's checked when people leave it or submit, never while they first type.
 * Submitting it wrong shows the error, says so in a status and moves focus to the input. Once the
 * error shows, it clears as soon as people fix it.
 *
 * @category Components/Forms/Input
 */
export default function InputValidation() {
	const email = ref("");
	const error = ref("");
	const status = ref("");
	const field = useTemplateRef<HTMLInputElement>();

	// Once an error shows, check again as people type, so it clears as soon as it's fixed.
	watch(
		() => email.value,
		(value) => {
			if (error.value) error.value = validate(value);
		},
	);

	// Only checks what people have typed, so tabbing past the input doesn't flag it.
	function leave() {
		if (email.value) error.value = validate(email.value);
	}

	async function subscribe() {
		error.value = validate(email.value);
		if (error.value) {
			status.value = "Couldn't subscribe. Check your email address.";
			// Focus once the error is in the page, so screen readers read it with the input.
			await nextTick();
			field.value?.focus();
			return;
		}
		status.value = "You're subscribed";
	}

	return (
		<form
			class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]"
			novalidate
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void subscribe();
			}}
		>
			<label for="validation-email" class="_font-size:sm _font-weight:medium">
				Email address
			</label>
			<IInput
				ref={field}
				id="validation-email"
				name="email"
				type="email"
				autocomplete="email"
				required={true}
				ariaInvalid={error.value !== ""}
				ariaDescribedby={error.value ? "validation-email-error" : undefined}
				v-model:value={email.value}
				onBlur={leave}
			/>
			{error.value && (
				<p
					id="validation-email-error"
					class="_margin:0 _font-size:sm _color:error _dark:color:error-300"
				>
					{error.value}
				</p>
			)}
			<div class="_margin-top:xs _display:flex _flex-wrap:wrap _align-items:center _gap:xs">
				<IButton type="submit" color="primary" label="Subscribe" />
				<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
					{status.value}
				</p>
			</div>
		</form>
	);
}
