import "virtual:styleframe.css";
import IInput from "../styled/IInput.uf.tsx";

/**
 * An input named by its `<label for>`, and described by its hint through `ariaDescribedby`.
 *
 * @category Components/Forms/Input
 */
export default function InputLabel() {
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]">
			<label for="label-phone" class="_font-size:sm _font-weight:medium">
				Phone number
			</label>
			<p id="label-phone-hint" class="_margin:0 _font-size:sm _color:text-weak">
				For international numbers, include the country code
			</p>
			<IInput id="label-phone" type="tel" autocomplete="tel" ariaDescribedby="label-phone-hint" />
		</div>
	);
}
