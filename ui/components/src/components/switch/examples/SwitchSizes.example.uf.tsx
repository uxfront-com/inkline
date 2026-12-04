import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISwitch from "../styled/ISwitch.uf.tsx";

/**
 * A switch at each of the five sizes, each beside its label.
 *
 * @category Components/Forms/Switch
 */
export default function SwitchSizes() {
	const xs = ref(true);
	const sm = ref(true);
	const md = ref(true);
	const lg = ref(true);
	const xl = ref(true);
	return (
		<div class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:xs">
			<ISwitch size="xs" label="Notifications (xs)" v-model:checked={xs.value} />
			<ISwitch size="sm" label="Notifications (sm)" v-model:checked={sm.value} />
			<ISwitch size="md" label="Notifications (md)" v-model:checked={md.value} />
			<ISwitch size="lg" label="Notifications (lg)" v-model:checked={lg.value} />
			<ISwitch size="xl" label="Notifications (xl)" v-model:checked={xl.value} />
		</div>
	);
}
