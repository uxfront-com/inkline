import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITextarea from "../styled/ITextarea.uf.tsx";

/**
 * A textarea named by its `<label for>`, and described by its hint through `ariaDescribedby`.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaLabel() {
	const details = ref("");
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]">
			<label for="label-details" class="_font-size:sm _font-weight:medium">
				What went wrong?
			</label>
			<p id="label-details-hint" class="_margin:0 _font-size:sm _color:text-weak">
				Include what you were doing, and any error message you saw
			</p>
			<ITextarea
				id="label-details"
				rows={4}
				ariaDescribedby="label-details-hint"
				v-model:value={details.value}
			/>
		</div>
	);
}
