import { nextTick, ref, useTemplateRef, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICheckbox from "../styled/ICheckbox.uf.tsx";

/**
 * A box people have to check, which says why when they don't. Submitting the form unchecked marks
 * the box invalid, shows its error, says so in a status and moves focus to the box. Checking it
 * clears the error.
 *
 * @category Components/Forms/Checkbox
 */
export default function CheckboxValidation() {
	const agreed = ref(false);
	const error = ref("");
	const status = ref("");
	const terms = useTemplateRef<HTMLInputElement>();

	// Checking the box fixes the error, so it clears right away.
	watch(
		() => agreed.value,
		(value) => {
			if (value) error.value = "";
		},
	);

	async function createAccount() {
		if (!agreed.value) {
			error.value = "Agree to the terms to create an account";
			status.value = "Couldn't create your account. Check the terms.";
			// Focus once the error is in the page, so screen readers read it with the checkbox.
			await nextTick();
			terms.value?.focus();
			return;
		}
		status.value = "Your account is ready";
	}

	return (
		<form
			class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _max-width:[24rem]"
			novalidate
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void createAccount();
			}}
		>
			<ICheckbox
				ref={terms}
				name="terms"
				label="I agree to the terms"
				required={true}
				ariaInvalid={error.value !== ""}
				ariaDescribedby={error.value ? "validation-terms-error" : undefined}
				v-model:checked={agreed.value}
			/>
			{error.value && (
				<p
					id="validation-terms-error"
					class="_margin:0 _padding-inline-start:[1.5rem] _font-size:sm _color:error _dark:color:error-300"
				>
					{error.value}
				</p>
			)}
			<div class="_margin-top:xs _display:flex _flex-wrap:wrap _align-items:center _gap:xs">
				<IButton type="submit" color="primary" label="Create account" />
				<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
					{status.value}
				</p>
			</div>
		</form>
	);
}
