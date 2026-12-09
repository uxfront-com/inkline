import "virtual:styleframe.css";
import IInput from "../styled/IInput.uf.tsx";

/**
 * Inputs as wide as the values they expect: a street address across the form, and a postal code and
 * a phone number narrower, each width a utility class on the Input's root.
 *
 * @category Components/Forms/Input
 */
export default function InputWidths() {
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _width:[100%] _max-width:[28rem]">
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="widths-street" class="_font-size:sm _font-weight:medium">
					Street address
				</label>
				<IInput id="widths-street" autocomplete="street-address" class="_width:[100%]" />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="widths-postal-code" class="_font-size:sm _font-weight:medium">
					Postal code
				</label>
				<IInput id="widths-postal-code" autocomplete="postal-code" class="_width:[13ch]" />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="widths-phone" class="_font-size:sm _font-weight:medium">
					Phone number
				</label>
				<IInput id="widths-phone" type="tel" autocomplete="tel" class="_width:[23ch]" />
			</div>
		</div>
	);
}
