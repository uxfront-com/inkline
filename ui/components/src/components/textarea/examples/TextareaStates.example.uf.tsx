import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITextarea from "../styled/ITextarea.uf.tsx";

/**
 * At rest, disabled, read-only, and invalid, its error message linked through `ariaDescribedby`,
 * each labelled and captioned.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaStates() {
	const message = ref("Could we move our call to Friday?");
	const notes = ref("Call back after 3pm");
	const terms = ref("Payment is due within 30 days.");
	const reason = ref("");
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _max-width:[24rem]">
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<label for="states-message" class="_font-size:sm _font-weight:medium">
					Message
				</label>
				<ITextarea id="states-message" rows={2} v-model:value={message.value} />
				<figcaption class="_font-size:xs _color:text-weak">
					At rest (try hovering, clicking or tabbing to it)
				</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<label for="states-notes" class="_font-size:sm _font-weight:medium">
					Notes
				</label>
				<ITextarea id="states-notes" rows={2} disabled={true} v-model:value={notes.value} />
				<figcaption class="_font-size:xs _color:text-weak">Disabled</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<label for="states-terms" class="_font-size:sm _font-weight:medium">
					Terms
				</label>
				<ITextarea id="states-terms" rows={2} readonly={true} v-model:value={terms.value} />
				<figcaption class="_font-size:xs _color:text-weak">Read-only</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<label for="states-reason" class="_font-size:sm _font-weight:medium">
					Reason for return
				</label>
				<ITextarea
					id="states-reason"
					rows={2}
					ariaInvalid={true}
					ariaDescribedby="states-reason-error"
					v-model:value={reason.value}
				/>
				<p
					id="states-reason-error"
					class="_margin:0 _font-size:sm _color:error _dark:color:error-300"
				>
					Enter a reason for returning the item
				</p>
				<figcaption class="_font-size:xs _color:text-weak">Invalid</figcaption>
			</figure>
		</div>
	);
}
