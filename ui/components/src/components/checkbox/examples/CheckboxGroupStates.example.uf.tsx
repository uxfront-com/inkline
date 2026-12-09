import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckboxGroup from "../styled/ICheckboxGroup.uf.tsx";

// The mixed select-all box is left out: `indeterminate` is a DOM property that only client code
// sets, so Astro can't show it. `CheckboxGroupSelectAll` shows it once an option is unchecked, and
// the browser tests in `test/checkbox` cover it.
/**
 * Some options checked, a select-all box with every option checked, disabled, and invalid, its error
 * message linked through `ariaDescribedby`, each captioned.
 *
 * @title States
 * @category Components/Forms/Checkbox Group
 */
export default function CheckboxGroupStates() {
	const emails = [
		{ value: "news", label: "Product news" },
		{ value: "tips", label: "Tips and guides" },
		{ value: "events", label: "Events near you" },
	];
	const some = ref(["news"]);
	const all = ref(["news", "tips", "events"]);
	const disabled = ref(["news"]);
	const invalid = ref<Array<string>>([]);
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _gap:lg">
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ICheckboxGroup
					name="states-default"
					legend="Which emails would you like?"
					options={emails}
					v-model:value={some.value}
				/>
				<figcaption class="_font-size:xs _color:text-weak">
					Some options checked (try tabbing through them)
				</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ICheckboxGroup
					name="states-all"
					legend="Which emails would you like?"
					selectAll="All emails"
					options={emails}
					v-model:value={all.value}
				/>
				<figcaption class="_font-size:xs _color:text-weak">
					With a select-all box, every option checked (try unchecking one)
				</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ICheckboxGroup
					name="states-disabled"
					legend="Which emails would you like?"
					disabled={true}
					options={emails}
					v-model:value={disabled.value}
				/>
				<figcaption class="_font-size:xs _color:text-weak">Disabled</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ICheckboxGroup
					name="states-invalid"
					legend="Which emails would you like?"
					ariaInvalid={true}
					ariaDescribedby="states-emails-error"
					options={emails}
					v-model:value={invalid.value}
				/>
				<p
					id="states-emails-error"
					class="_margin:0 _font-size:sm _color:error _dark:color:error-300"
				>
					Pick at least one email to sign up for
				</p>
				<figcaption class="_font-size:xs _color:text-weak">Invalid</figcaption>
			</figure>
		</div>
	);
}
