import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckbox from "../styled/ICheckbox.uf.tsx";

// The mixed box is left out: `indeterminate` is a DOM property that only client code sets, so Astro
// can't show it. `CheckboxIndeterminate` shows it once some of its options are checked, and the
// browser tests in `test/checkbox` cover it.
/**
 * Unchecked, checked, disabled, read-only, and invalid, its error message linked through
 * `ariaDescribedby`, each captioned.
 *
 * @category Components/Forms/Checkbox
 */
export default function CheckboxStates() {
	const unchecked = ref(false);
	const checked = ref(true);
	const disabledOff = ref(false);
	const disabledOn = ref(true);
	const readonlyOff = ref(false);
	const readonlyOn = ref(true);
	const terms = ref(false);
	return (
		<div class="_display:flex _flex-direction:column _gap:sm">
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ICheckbox label="Email me updates" v-model:checked={unchecked.value} />
				<figcaption class="_font-size:xs _color:text-weak">
					Unchecked (try clicking or tabbing to it)
				</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ICheckbox label="Email me updates" v-model:checked={checked.value} />
				<figcaption class="_font-size:xs _color:text-weak">Checked</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<div class="_display:flex _flex-direction:column _align-items:[flex-start]">
					<ICheckbox label="Text me updates" disabled={true} v-model:checked={disabledOff.value} />
					<ICheckbox label="Email me updates" disabled={true} v-model:checked={disabledOn.value} />
				</div>
				<figcaption class="_font-size:xs _color:text-weak">Disabled</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<div class="_display:flex _flex-direction:column _align-items:[flex-start]">
					<ICheckbox label="Text me updates" readonly={true} v-model:checked={readonlyOff.value} />
					<ICheckbox label="Email me updates" readonly={true} v-model:checked={readonlyOn.value} />
				</div>
				<figcaption class="_font-size:xs _color:text-weak">
					Read-only (try clicking or pressing Space)
				</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ICheckbox
					label="I agree to the terms"
					required={true}
					ariaInvalid={true}
					ariaDescribedby="states-terms-error"
					v-model:checked={terms.value}
				/>
				<p
					id="states-terms-error"
					class="_margin:0 _font-size:sm _color:error _dark:color:error-300"
				>
					Agree to the terms to create an account
				</p>
				<figcaption class="_font-size:xs _color:text-weak">Invalid</figcaption>
			</figure>
		</div>
	);
}
