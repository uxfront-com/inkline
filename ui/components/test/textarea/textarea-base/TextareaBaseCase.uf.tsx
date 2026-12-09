// A harness parent: `mount` takes props but no slots, so this fills the root's slot.
import ITextareaBase from "../../../src/components/textarea/headless/ITextareaBase.uf.tsx";

export default function TextareaBaseCase() {
	return (
		<ITextareaBase data-size="md">
			<label for="base-message">Message</label>
			<textarea id="base-message" />
		</ITextareaBase>
	);
}
