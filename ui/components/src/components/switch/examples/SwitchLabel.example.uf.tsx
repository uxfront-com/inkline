import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISwitch from "../styled/ISwitch.uf.tsx";

/**
 * A switch named by a `<label for>` beside it, and described by its hint through `ariaDescribedby`.
 *
 * @category Components/Forms/Switch
 */
export default function SwitchLabel() {
	const on = ref(false);
	return (
		<div class="_display:flex _align-items:[flex-start] _justify-content:[space-between] _gap:md _max-width:[24rem]">
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="label-replies" class="_font-size:sm _font-weight:medium">
					Email me about replies
				</label>
				<p id="label-replies-hint" class="_margin:0 _font-size:sm _color:text-weak">
					At most one email a day
				</p>
			</div>
			<ISwitch id="label-replies" ariaDescribedby="label-replies-hint" v-model:checked={on.value} />
		</div>
	);
}
