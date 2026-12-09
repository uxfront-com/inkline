import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITextarea from "../styled/ITextarea.uf.tsx";

/**
 * A limit stated in the hint, and a count under the text that says how many characters are left,
 * and lets people go over it.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaCount() {
	const bio = ref(
		"Mathematician and writer, known for her work on Charles Babbage's Analytical Engine. She wrote what's often called the first computer program.",
	);
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]">
			<label for="count-bio" class="_font-size:sm _font-weight:medium">
				Bio
			</label>
			<p id="count-bio-hint" class="_margin:0 _font-size:sm _color:text-weak">
				You can enter up to 160 characters
			</p>
			<ITextarea
				id="count-bio"
				limit={160}
				ariaDescribedby="count-bio-hint"
				v-model:value={bio.value}
			/>
		</div>
	);
}
