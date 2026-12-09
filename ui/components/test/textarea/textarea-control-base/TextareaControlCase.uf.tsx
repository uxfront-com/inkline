// A harness parent: it binds the control's `value` model to its own state, shows that state, and
// emits `input` whenever that state changes. With `limit`, the control counts against a limit of 5
// and is described by a hint and the count's id. With `grow`, it grows up to 4 rows.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import ITextareaControlBase from "../../../src/components/textarea/headless/ITextareaControlBase.uf.tsx";

export default function TextareaControlCase({
	initial = "",
	limit = false,
	grow = false,
}: {
	initial?: string;
	limit?: boolean;
	grow?: boolean;
}) {
	const emit = defineEmits<{ input: [value: string] }>();
	const value = ref(initial);
	watch(
		() => value.value,
		(next) => emit("input", next),
	);

	return (
		<div>
			<label for="control-message">Message</label>
			{limit ? (
				<ITextareaControlBase
					id="control-message"
					limit={5}
					ariaDescribedby="control-hint"
					v-model:value={value.value}
				/>
			) : grow ? (
				<ITextareaControlBase
					id="control-message"
					rows={2}
					autoGrow={true}
					maxRows={4}
					v-model:value={value.value}
				/>
			) : (
				<ITextareaControlBase id="control-message" name="message" v-model:value={value.value} />
			)}
			<p id="control-hint">Up to 5 characters</p>
			<p id="control-message-count">Counted</p>
			<output>{value.value}</output>
		</div>
	);
}
