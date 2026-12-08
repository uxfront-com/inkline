import { nextTick, ref, useTemplateRef, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITextarea from "../styled/ITextarea.uf.tsx";

/** The most characters the message takes. */
const LIMIT = 200;

/**
 * A message that's checked when people submit, with `Enter` for new lines. Submitting it empty or
 * over the limit shows the error, says so in a status and moves focus to the textarea. Once the
 * error shows, it clears as soon as people fix it.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaValidation() {
	const message = ref("");
	const error = ref("");
	const status = ref("");
	const field = useTemplateRef<HTMLTextAreaElement>();

	// Returns an error message, or an empty string when the message is fine.
	function validate(value: string) {
		if (!value.trim()) return "Enter a message";
		if (Array.from(value).length > LIMIT) return `Message must be ${LIMIT} characters or fewer`;
		return "";
	}

	// Once an error shows, check again as people type, so it clears as soon as it's fixed.
	watch(
		() => message.value,
		(value) => {
			if (error.value) error.value = validate(value);
		},
	);

	async function send() {
		error.value = validate(message.value);
		if (error.value) {
			status.value = "Couldn't send your message. Check what you've written.";
			// Focus once the error is in the page, so screen readers read it with the textarea.
			await nextTick();
			field.value?.focus();
			return;
		}
		status.value = "Message sent";
	}

	return (
		<form
			class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]"
			novalidate
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void send();
			}}
		>
			<label for="validation-message" class="_font-size:sm _font-weight:medium">
				Message
			</label>
			<p id="validation-message-hint" class="_margin:0 _font-size:sm _color:text-weak">
				You can enter up to {LIMIT} characters
			</p>
			<ITextarea
				ref={field}
				id="validation-message"
				name="message"
				limit={LIMIT}
				required={true}
				ariaInvalid={error.value !== ""}
				ariaDescribedby={
					error.value
						? "validation-message-error validation-message-hint"
						: "validation-message-hint"
				}
				v-model:value={message.value}
			/>
			{error.value && (
				<p
					id="validation-message-error"
					class="_margin:0 _font-size:sm _color:error _dark:color:error-300"
				>
					{error.value}
				</p>
			)}
			<div class="_margin-top:xs _display:flex _flex-wrap:wrap _align-items:center _gap:xs">
				<IButton type="submit" color="primary" label="Send" />
				<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
					{status.value}
				</p>
			</div>
		</form>
	);
}
