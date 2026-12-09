import "virtual:styleframe.css";
import ITextarea from "../styled/ITextarea.uf.tsx";

/**
 * A textarea people resize, three rows tall to start, and one that grows with its text from two rows
 * up to six, then scrolls.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaHeight() {
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _max-width:[24rem]">
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="height-address" class="_font-size:sm _font-weight:medium">
					Street address
				</label>
				<ITextarea id="height-address" rows={3} autocomplete="street-address" />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="height-comment" class="_font-size:sm _font-weight:medium">
					Comment
				</label>
				<ITextarea id="height-comment" rows={2} autoGrow={true} maxRows={6} />
			</div>
		</div>
	);
}
