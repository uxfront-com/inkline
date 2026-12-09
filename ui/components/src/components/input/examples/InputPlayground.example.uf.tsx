import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IInput from "../styled/IInput.uf.tsx";

/**
 * A labelled email input, empty, with every other prop left to its default.
 *
 * @category Components/Forms/Input
 */
export default function InputPlayground() {
	const email = ref("");
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]">
			<label for="playground-email" class="_font-size:sm _font-weight:medium">
				Email address
			</label>
			<IInput
				id="playground-email"
				name="email"
				type="email"
				autocomplete="email"
				v-model:value={email.value}
			/>
		</div>
	);
}
