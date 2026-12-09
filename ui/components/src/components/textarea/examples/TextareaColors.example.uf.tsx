import "virtual:styleframe.css";
import ITextarea from "../styled/ITextarea.uf.tsx";

/**
 * The three colors, `light` and `dark`, which keep their look in either mode, and `neutral`, which follows it.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaColors() {
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _max-width:[24rem]">
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="colors-light" class="_font-size:sm _font-weight:medium">
					Light
				</label>
				<ITextarea id="colors-light" color="light" rows={2} />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="colors-dark" class="_font-size:sm _font-weight:medium">
					Dark
				</label>
				<ITextarea id="colors-dark" color="dark" rows={2} />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="colors-neutral" class="_font-size:sm _font-weight:medium">
					Neutral
				</label>
				<ITextarea id="colors-neutral" color="neutral" rows={2} />
			</div>
		</div>
	);
}
