import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISwitch from "../styled/ISwitch.uf.tsx";

/**
 * A labelled switch, on, with every other prop left to its default.
 *
 * @category Components/Forms/Switch
 */
export default function SwitchPlayground() {
	const on = ref(true);
	return (
		<div>
			<ISwitch id="playground-wifi" label="Wi-Fi" v-model:checked={on.value} />
		</div>
	);
}
