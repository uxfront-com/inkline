import { nextTick, ref, useTemplateRef, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICheckboxGroup from "../styled/ICheckboxGroup.uf.tsx";

/**
 * A group people have to pick at least one option from, which says so when they don't. Submitting
 * the form with none checked marks the group invalid, links its error after its hint, says so in a
 * status and moves focus to the first box. Checking one clears the error.
 *
 * @title Validation
 * @category Components/Forms/Checkbox Group
 */
export default function CheckboxGroupValidation() {
	const picked = ref<Array<string>>([]);
	const error = ref("");
	const status = ref("");
	const group = useTemplateRef<HTMLFieldSetElement>();

	// Picking one fixes the error, so it clears right away.
	watch(
		() => picked.value,
		(value) => {
			if (value.length) error.value = "";
		},
	);

	async function signUp() {
		if (!picked.value.length) {
			error.value = "Pick at least one email to sign up for";
			status.value = "Couldn't sign you up. Pick at least one email.";
			// Focus the first box once the error is in the page, so screen readers read it with the group.
			await nextTick();
			group.value?.querySelector("input")?.focus();
			return;
		}
		status.value = "You're signed up";
	}

	return (
		<form
			class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _max-width:[24rem]"
			novalidate
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void signUp();
			}}
		>
			<ICheckboxGroup
				ref={group}
				name="emails"
				legend="Which emails would you like?"
				ariaInvalid={error.value !== ""}
				ariaDescribedby={
					error.value ? "validation-emails-hint validation-emails-error" : "validation-emails-hint"
				}
				options={[
					{ value: "news", label: "Product news" },
					{ value: "tips", label: "Tips and guides" },
					{ value: "events", label: "Events near you" },
				]}
				v-model:value={picked.value}
			/>
			<p id="validation-emails-hint" class="_margin:0 _font-size:sm _color:text-weak">
				Pick at least one.
			</p>
			{error.value && (
				<p
					id="validation-emails-error"
					class="_margin:0 _font-size:sm _color:error _dark:color:error-300"
				>
					{error.value}
				</p>
			)}
			<div class="_margin-top:xs _display:flex _flex-wrap:wrap _align-items:center _gap:xs">
				<IButton type="submit" color="primary" label="Sign up" />
				<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
					{status.value}
				</p>
			</div>
		</form>
	);
}
