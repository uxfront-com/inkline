import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISlider from "../styled/ISlider.uf.tsx";
import { timeOf } from "./format";

/**
 * A time of day, which is a number of minutes for the page. `valueText` says it as a time, the way
 * the text beside the label shows it.
 *
 * @category Components/Forms/Slider
 */
export default function SliderWords() {
	const minutes = ref(1170);
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _width:full _max-width:[24rem] _font-size:sm">
			<div class="_display:flex _justify-content:[space-between] _gap:sm">
				<label for="words-reminder" class="_font-weight:medium">
					Reminder
				</label>
				<span class="_font-variant-numeric:tabular-nums">{timeOf(minutes.value)}</span>
			</div>
			<ISlider
				id="words-reminder"
				min={480}
				max={1320}
				step={30}
				valueText={timeOf(minutes.value)}
				v-model:value={minutes.value}
			/>
		</div>
	);
}
