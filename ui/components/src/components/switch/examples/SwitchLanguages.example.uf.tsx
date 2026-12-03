import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISwitch from "../styled/ISwitch.uf.tsx";

/**
 * Arabic settings, right to left, where the thumb of a switch that's on sits at the left.
 *
 * @category Components/Forms/Switch
 */
export default function SwitchLanguages() {
	const wifi = ref(true);
	const bluetooth = ref(false);
	return (
		<div
			dir="rtl"
			lang="ar"
			style="display: flex; flex-direction: column; align-items: flex-start; gap: var(--spacing--xs)"
		>
			<ISwitch label="واي فاي" v-model:checked={wifi.value} />
			<ISwitch label="بلوتوث" v-model:checked={bluetooth.value} />
		</div>
	);
}
