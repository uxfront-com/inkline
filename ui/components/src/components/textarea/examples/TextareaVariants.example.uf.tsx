import "virtual:styleframe.css";
import ITextarea from "../styled/ITextarea.uf.tsx";

/**
 * The three variants: `default`, with a border all round, `soft`, filled, and `ghost`, underlined.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaVariants() {
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _max-width:[24rem]">
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="variants-default" class="_font-size:sm _font-weight:medium">
					Default
				</label>
				<ITextarea id="variants-default" variant="default" rows={2} />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="variants-soft" class="_font-size:sm _font-weight:medium">
					Soft
				</label>
				<ITextarea id="variants-soft" variant="soft" rows={2} />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="variants-ghost" class="_font-size:sm _font-weight:medium">
					Ghost
				</label>
				<ITextarea id="variants-ghost" variant="ghost" rows={2} />
			</div>
		</div>
	);
}
