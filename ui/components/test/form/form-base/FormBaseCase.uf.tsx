// The headless Form around native controls. `scenario` picks what it's given: `default` has your class,
// attributes and listeners, `errors` arrives with errors, `words` says everything in Dutch, `loading` is
// on its way, `status` says what happened, `short` has no summary and `mistakes` has two errors a
// developer should hear about.
import { ref } from "@uxfront/unframework";

import IFormBase from "../../../src/components/form/headless/IFormBase.uf.tsx";
import type { FormError } from "../../../src/components/form/types.ts";

const WRONG: Array<FormError> = [
	{ name: "email", message: "Enter an email address" },
	{ name: "size", id: "size-group", message: "Pick a size" },
	{ message: "This event is full" },
];
const MISTAKES: Array<FormError> = [
	{ name: "emial", message: "Enter an email address" },
	{ name: "color", message: "Pick a color" },
	{ message: "This event is full" },
];

export default function FormBaseCase({ scenario = "default" }: { scenario?: string }) {
	const errors = ref<Array<FormError>>(
		scenario === "mistakes" ? MISTAKES : scenario === "default" ? [] : WRONG,
	);
	const submits = ref(0);

	return (
		<div>
			<IFormBase
				id="form"
				class="mine"
				data-testid="invite"
				action="/invite"
				aria-label="Invitation"
				v-model:errors={errors.value}
				loading={scenario === "loading"}
				status={scenario === "status" ? "Invitation sent" : ""}
				summary={scenario !== "short"}
				heading={scenario === "words" ? "Er is een probleem" : undefined}
				headingLevel={scenario === "words" ? 3 : 2}
				errorLabel={scenario === "words" ? "Fout" : undefined}
				onSubmit={(event: SubmitEvent) => {
					event.preventDefault();
					submits.value += 1;
				}}
			>
				<input id="email" name="email" type="email" required aria-label="Email" />
				<fieldset id="size-group">
					<legend>Size</legend>
					<label>
						<input type="radio" name="size" value="s" /> Small
					</label>
					<label>
						<input type="radio" name="size" value="l" /> Large
					</label>
				</fieldset>
				<input type="checkbox" name="color" value="red" aria-label="Red" />
				<input type="hidden" name="event" value="42" />
				<button id="send" type="submit" name="how" value="now">
					Send
				</button>
				<button id="reset" type="reset">
					Reset
				</button>
			</IFormBase>
			<button
				id="replace"
				type="button"
				onClick={() => {
					errors.value = [{ name: "email", message: "That address bounced" }];
				}}
			>
				Replace
			</button>
			<output id="submits">{submits.value}</output>
			<output id="count">{errors.value.length}</output>
		</div>
	);
}
