import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISwitch from "../styled/ISwitch.uf.tsx";

/**
 * Off, on, disabled, read-only, and invalid, its error message linked through `ariaDescribedby`, each
 * captioned.
 *
 * @category Components/Forms/Switch
 */
export default function SwitchStates() {
	const wifi = ref(false);
	const bluetooth = ref(true);
	const sync = ref(true);
	const sso = ref(true);
	const alerts = ref(false);
	return (
		<div class="_display:flex _flex-direction:column _gap:sm">
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ISwitch label="Wi-Fi" v-model:checked={wifi.value} />
				<figcaption class="_font-size:xs _color:text-weak">
					Off (try clicking or tabbing to it)
				</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ISwitch label="Bluetooth" v-model:checked={bluetooth.value} />
				<figcaption class="_font-size:xs _color:text-weak">On</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ISwitch label="Sync" disabled={true} v-model:checked={sync.value} />
				<figcaption class="_font-size:xs _color:text-weak">Disabled</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ISwitch label="Single sign-on" readonly={true} v-model:checked={sso.value} />
				<figcaption class="_font-size:xs _color:text-weak">Read-only (try flipping it)</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<ISwitch
					label="Price alerts"
					ariaInvalid={true}
					ariaDescribedby="states-alerts-error"
					v-model:checked={alerts.value}
				/>
				<p id="states-alerts-error" class="_margin:0 _font-size:sm _color:error">
					Couldn't turn on price alerts. Try again.
				</p>
				<figcaption class="_font-size:xs _color:text-weak">Invalid</figcaption>
			</figure>
		</div>
	);
}
