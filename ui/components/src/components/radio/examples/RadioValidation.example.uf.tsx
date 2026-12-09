import { nextTick, ref, useTemplateRef, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IRadioGroup from "../styled/IRadioGroup.uf.tsx";

/**
 * A required group, checked when people submit. Submitting with no answer shows the group's error,
 * marks it invalid, says so in a status and moves focus to the first radio. Choosing one clears
 * the error.
 *
 * @category Components/Forms/RadioGroup
 */
export default function RadioValidation() {
	const delivery = ref<string | undefined>(undefined);
	const error = ref("");
	const status = ref("");
	const form = useTemplateRef<HTMLFormElement>();

	// An answer fixes the error, so it clears as soon as there is one.
	watch(
		() => delivery.value,
		(value) => {
			if (value) error.value = "";
		},
	);

	async function order() {
		if (!delivery.value) {
			error.value = "Choose how you'd like your order delivered";
			status.value = "Couldn't place your order. Check the delivery options.";
			// Focus once the error is in the page, so screen readers read it with the group. A radio
			// takes no ref, so the form finds the first one.
			await nextTick();
			form.value?.querySelector<HTMLInputElement>('input[type="radio"]')?.focus();
			return;
		}
		status.value = "Order placed";
	}

	return (
		<form
			ref={form}
			class="_display:flex _flex-direction:column _gap:xs _max-width:[24rem]"
			novalidate
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void order();
			}}
		>
			<IRadioGroup
				name="validation-delivery"
				legend="How would you like it delivered?"
				required={true}
				error={error.value || undefined}
				v-model:value={delivery.value}
				options={[
					{ value: "standard", label: "Standard" },
					{ value: "express", label: "Express" },
				]}
			/>
			<div class="_display:flex _flex-wrap:wrap _align-items:center _gap:xs">
				<IButton type="submit" color="primary" label="Place order" />
				<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
					{status.value}
				</p>
			</div>
		</form>
	);
}
