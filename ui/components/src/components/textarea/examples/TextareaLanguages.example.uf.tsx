import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITextarea from "../styled/ITextarea.uf.tsx";

/**
 * An Arabic textarea in a right-to-left form, with `dir="auto"`, so it follows the direction of what
 * people type.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaLanguages() {
	const message = ref("مرحبا، هل يمكننا تأجيل الاجتماع؟");
	return (
		<div
			dir="rtl"
			lang="ar"
			class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]"
		>
			<label for="languages-message" class="_font-size:sm _font-weight:medium">
				الرسالة
			</label>
			<ITextarea id="languages-message" dir="auto" rows={3} v-model:value={message.value} />
		</div>
	);
}
