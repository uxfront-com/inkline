import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISlider from "../styled/ISlider.uf.tsx";

const marks = [
	{ value: 0, label: "Small" },
	{ value: 1, label: "Medium" },
	{ value: 2, label: "Large" },
];

/**
 * Three text sizes, each with a mark and a label. `valueText` says the label, since the marks are
 * only drawn.
 *
 * @category Components/Forms/Slider
 */
export default function SliderMarks() {
	const size = ref(1);
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _width:full _max-width:[24rem] _font-size:sm">
			<label for="marks-size" class="_font-weight:medium">
				Text size
			</label>
			<ISlider
				id="marks-size"
				max={2}
				marks={marks}
				valueText={marks[size.value]?.label}
				v-model:value={size.value}
			/>
		</div>
	);
}
