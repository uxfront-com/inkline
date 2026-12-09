import "virtual:styleframe.css";
import IInput from "../styled/IInput.uf.tsx";

/**
 * The types that pick the keyboard on phones, each with its `autocomplete`, and a security code with
 * `inputmode="numeric"`, since its digits aren't an amount. Values that aren't words turn off
 * spellcheck.
 *
 * @category Components/Forms/Input
 */
export default function InputTypes() {
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _max-width:[24rem]">
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="types-email" class="_font-size:sm _font-weight:medium">
					Email address
				</label>
				<IInput id="types-email" type="email" autocomplete="email" spellcheck="false" />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="types-phone" class="_font-size:sm _font-weight:medium">
					Phone number
				</label>
				<IInput id="types-phone" type="tel" autocomplete="tel" />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="types-website" class="_font-size:sm _font-weight:medium">
					Website
				</label>
				<IInput id="types-website" type="url" spellcheck="false" />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="types-code" class="_font-size:sm _font-weight:medium">
					Security code
				</label>
				<IInput
					id="types-code"
					inputmode="numeric"
					autocomplete="one-time-code"
					spellcheck="false"
				/>
			</div>
		</div>
	);
}
