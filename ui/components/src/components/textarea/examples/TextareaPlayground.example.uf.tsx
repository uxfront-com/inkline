import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITextarea from "../styled/ITextarea.uf.tsx";

/**
 * A labelled textarea, empty, with every other prop left to its default.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaPlayground() {
	const message = ref("");
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]">
			<label for="playground-message" class="_font-size:sm _font-weight:medium">
				Message
			</label>
			<ITextarea id="playground-message" name="message" v-model:value={message.value} />
		</div>
	);
}
