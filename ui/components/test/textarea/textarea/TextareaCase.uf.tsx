// A harness parent. It binds the textarea's `value` model to its own state, shows that state in an
// `<output>`, and emits `input` whenever that state changes. Each `scenario` renders a different set:
//
// - `default`: a labelled "Message" that takes the state props.
// - `form`: a form with a bound "Message", an unbound "Notes", a disabled "Draft" and a submit button.
//   The form emits `submit` and cancels it.
// - `rest`: a textarea given attributes, a class, a style, an `input` listener and a ref, which a
//   button focuses. The listener emits `native`.
// - `sizes`: a textarea at each of the five sizes.
// - `data`: one that grows up to 6 rows with a limit, and one with `maxRows` but no `autoGrow`.
// - `count`: a "Bio" with a limit of 10, described by its hint.
// - `invalid`: an invalid textarea described by its error message, beside a valid one.
// - `grow`: a textarea that grows from 1 row up to 3.
// - `label`, `aria-label`, `labelledby`: a textarea named only by a label with text, an
//   `ariaLabel` or an `aria-labelledby`.
// - `limit-no-id`: a textarea named by its `ariaLabel`, with a limit and no id.
// - `reset`: a form with a bound "Bio" and an unbound "Notes", each with a limit of 10, and a reset
//   button.
// - `reset-cancelled`: a form with a bound "Bio" with a limit of 10, and a reset button, which
//   cancels every reset, as a page that asks before it discards changes does when people say no.
// - `dialog`: a closed `<dialog>` with a bound "Bio" with a limit of 10.
// - `contract`: the Open Components contract's own example, a "bio" with a limit of 160, described
//   by a hint, and nothing around it.
import { defineEmits, ref, useTemplateRef, watch } from "@uxfront/unframework";

import ITextarea from "../../../src/components/textarea/styled/ITextarea.uf.tsx";

export default function TextareaCase({
	initial = "",
	disabled = false,
	readonly = false,
	required = false,
	rows,
	scenario = "default",
}: {
	initial?: string;
	disabled?: boolean;
	readonly?: boolean;
	required?: boolean;
	rows?: number;
	scenario?:
		| "default"
		| "form"
		| "rest"
		| "sizes"
		| "data"
		| "count"
		| "invalid"
		| "grow"
		| "label"
		| "aria-label"
		| "labelledby"
		| "limit-no-id"
		| "reset"
		| "reset-cancelled"
		| "dialog"
		| "contract";
}) {
	const emit = defineEmits<{ input: [value: string]; native: [event: string]; submit: [] }>();
	const value = ref(initial);
	const field = useTemplateRef<HTMLTextAreaElement>();
	watch(
		() => value.value,
		(next) => emit("input", next),
	);

	return (
		<>
			{scenario === "form" ? (
				<form
					aria-label="Feedback"
					onSubmit={(event: SubmitEvent) => {
						event.preventDefault();
						emit("submit");
					}}
				>
					<label for="form-message">Message</label>
					<ITextarea id="form-message" name="message" v-model:value={value.value} />
					<label for="form-notes">Notes</label>
					<ITextarea id="form-notes" name="notes" />
					<label for="form-draft">Draft</label>
					<ITextarea id="form-draft" name="draft" disabled={true} />
					<button type="submit">Send</button>
				</form>
			) : scenario === "rest" ? (
				<div>
					<label for="rest-message">Message</label>
					<ITextarea
						ref={field}
						id="rest-message"
						data-test="message"
						title="Your message"
						class="wide"
						style="margin-top: 4px"
						onInput={(event: Event) =>
							emit("native", `input on ${(event.currentTarget as Element).localName}`)
						}
						v-model:value={value.value}
					/>
					<output>{value.value}</output>
					<button type="button" onClick={() => field.value?.focus()}>
						Focus the textarea
					</button>
				</div>
			) : scenario === "sizes" ? (
				<div>
					<ITextarea ariaLabel="Extra small" size="xs" />
					<ITextarea ariaLabel="Small" size="sm" />
					<ITextarea ariaLabel="Medium" />
					<ITextarea ariaLabel="Large" size="lg" />
					<ITextarea ariaLabel="Extra large" size="xl" />
				</div>
			) : scenario === "data" ? (
				<div>
					<ITextarea
						id="data-comment"
						ariaLabel="Comment"
						rows={2}
						autoGrow={true}
						maxRows={6}
						limit={100}
					/>
					<ITextarea ariaLabel="Notes" maxRows={6} />
				</div>
			) : scenario === "count" ? (
				<div>
					<label for="bio">Bio</label>
					<p id="bio-hint">Up to 10 characters</p>
					<ITextarea id="bio" limit={10} ariaDescribedby="bio-hint" v-model:value={value.value} />
					<output>{value.value}</output>
				</div>
			) : scenario === "invalid" ? (
				<div>
					<label for="reason">Reason for return</label>
					<ITextarea id="reason" ariaInvalid={true} ariaDescribedby="reason-error" />
					<p id="reason-error">Enter a reason for returning the item</p>
					<label for="comment">Comment</label>
					<ITextarea id="comment" ariaInvalid={false} />
				</div>
			) : scenario === "grow" ? (
				<div>
					<label for="grow-comment">Comment</label>
					<ITextarea
						id="grow-comment"
						rows={1}
						autoGrow={true}
						maxRows={3}
						v-model:value={value.value}
					/>
				</div>
			) : scenario === "label" ? (
				<div>
					<label for="named-label">Message</label>
					<ITextarea id="named-label" />
				</div>
			) : scenario === "aria-label" ? (
				<ITextarea ariaLabel="Message" />
			) : scenario === "labelledby" ? (
				<div>
					<p id="named-heading">Message</p>
					<ITextarea aria-labelledby="named-heading" />
				</div>
			) : scenario === "limit-no-id" ? (
				<ITextarea ariaLabel="Bio" limit={10} />
			) : scenario === "reset" ? (
				<form aria-label="Profile">
					<label for="reset-bio">Bio</label>
					<ITextarea id="reset-bio" name="bio" limit={10} v-model:value={value.value} />
					<label for="reset-notes">Notes</label>
					<ITextarea id="reset-notes" name="notes" limit={10} />
					<output>{value.value}</output>
					<button type="reset">Clear</button>
				</form>
			) : scenario === "reset-cancelled" ? (
				<form aria-label="Draft" onReset={(event: Event) => event.preventDefault()}>
					<label for="kept-bio">Bio</label>
					<ITextarea id="kept-bio" name="bio" limit={10} v-model:value={value.value} />
					<output>{value.value}</output>
					<button type="reset">Clear</button>
				</form>
			) : scenario === "dialog" ? (
				<dialog aria-label="Edit profile">
					<label for="dialog-bio">Bio</label>
					<ITextarea id="dialog-bio" limit={10} v-model:value={value.value} />
				</dialog>
			) : scenario === "contract" ? (
				<ITextarea id="bio" limit={160} ariaDescribedby="bio-hint" />
			) : (
				<div>
					<label for="message">Message</label>
					<ITextarea
						id="message"
						name="message"
						color="dark"
						size="lg"
						rows={rows}
						disabled={disabled}
						readonly={readonly}
						required={required}
						v-model:value={value.value}
					/>
					<output>{value.value}</output>
				</div>
			)}
		</>
	);
}
