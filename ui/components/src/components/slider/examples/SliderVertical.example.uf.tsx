import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISlider from "../styled/ISlider.uf.tsx";

/**
 * Two channels of a mixer. A vertical Slider is as tall as what holds it.
 *
 * @category Components/Forms/Slider
 */
export default function SliderVertical() {
	const bass = ref(60);
	const treble = ref(35);
	return (
		<div class="_display:flex _justify-content:center _gap:[2.5rem] _width:full _max-width:[24rem] _font-size:sm">
			<div class="_display:flex _flex-direction:column _align-items:center _gap:2xs">
				<span class="_font-variant-numeric:tabular-nums">{`${String(bass.value)}%`}</span>
				<div class="_height:[10rem]">
					<ISlider
						id="vertical-bass"
						orientation="vertical"
						valueText={`${String(bass.value)}%`}
						v-model:value={bass.value}
					/>
				</div>
				<label for="vertical-bass" class="_font-weight:medium">
					Bass
				</label>
			</div>
			<div class="_display:flex _flex-direction:column _align-items:center _gap:2xs">
				<span class="_font-variant-numeric:tabular-nums">{`${String(treble.value)}%`}</span>
				<div class="_height:[10rem]">
					<ISlider
						id="vertical-treble"
						orientation="vertical"
						valueText={`${String(treble.value)}%`}
						v-model:value={treble.value}
					/>
				</div>
				<label for="vertical-treble" class="_font-weight:medium">
					Treble
				</label>
			</div>
		</div>
	);
}
