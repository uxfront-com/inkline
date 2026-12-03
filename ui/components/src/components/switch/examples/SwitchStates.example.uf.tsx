import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISwitch from "../styled/ISwitch.uf.tsx";

/**
 * Off, on, disabled, read-only, and invalid, its error message linked through `ariaDescribedby`.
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
		<div style="display: flex; flex-direction: column; align-items: flex-start; gap: var(--spacing--xs)">
			<ISwitch label="Wi-Fi" v-model:checked={wifi.value} />
			<ISwitch label="Bluetooth" v-model:checked={bluetooth.value} />
			<ISwitch label="Sync" disabled={true} v-model:checked={sync.value} />
			<ISwitch label="Single sign-on" readonly={true} v-model:checked={sso.value} />
			<div style="display: flex; flex-direction: column; gap: var(--spacing--2xs)">
				<ISwitch
					label="Price alerts"
					ariaInvalid={true}
					ariaDescribedby="states-alerts-error"
					v-model:checked={alerts.value}
				/>
				<p
					id="states-alerts-error"
					style="margin: 0; font-size: var(--font-size--sm); color: var(--color--error)"
				>
					Couldn't turn on price alerts. Try again.
				</p>
			</div>
		</div>
	);
}
