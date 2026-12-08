import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckbox from "../styled/ICheckbox.uf.tsx";

/**
 * A checkbox named by the label it wraps, and described by its hint through `ariaDescribedby`.
 *
 * @category Components/Forms/Checkbox
 */
export default function CheckboxLabel() {
	const updates = ref(false);
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]">
			<ICheckbox
				name="updates"
				label="Email me product updates"
				ariaDescribedby="label-updates-hint"
				v-model:checked={updates.value}
			/>
			<p
				id="label-updates-hint"
				class="_margin:0 _padding-inline-start:[1.5rem] _font-size:sm _color:text-weak"
			>
				About once a month. You can stop them at any time.
			</p>
		</div>
	);
}
