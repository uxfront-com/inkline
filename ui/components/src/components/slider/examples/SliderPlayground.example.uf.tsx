import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISlider from "../styled/ISlider.uf.tsx";

/**
 * A volume, with its value beside its label. It starts at 50, and moves by 1 from 0 to 100.
 *
 * @category Components/Forms/Slider
 */
export default function SliderPlayground() {
	const volume = ref(50);
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _width:full _max-width:[24rem] _font-size:sm">
			<div class="_display:flex _justify-content:[space-between] _gap:sm">
				<label for="playground-volume" class="_font-weight:medium">
					Volume
				</label>
				<span class="_font-variant-numeric:tabular-nums">{`${String(volume.value)}%`}</span>
			</div>
			<ISlider
				id="playground-volume"
				valueText={`${String(volume.value)}%`}
				v-model:value={volume.value}
			/>
		</div>
	);
}
