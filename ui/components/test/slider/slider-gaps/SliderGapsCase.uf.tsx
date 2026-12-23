// Values the page gives that a Slider can't show as they are: ranges closer than their gap, a gap
// between two steps, one wider than the scale, and values off the scale. "Parent" moves one end.
import { ref } from "@uxfront/unframework";

import ISlider from "../../../src/components/slider/styled/ISlider.uf.tsx";

export default function SliderGapsCase() {
	const lowest = ref(50);
	const highest = ref(55);
	const topStart = ref(97);
	const topEnd = ref(99);
	const unevenStart = ref(40);
	const unevenEnd = ref(80);
	const above = ref(150);
	const between = ref(13);
	return (
		<div>
			<ISlider
				range={true}
				minGap={10}
				ariaLabel="Close"
				labels={{ start: "Close start", end: "Close end" }}
				v-model:start={lowest.value}
				v-model:end={highest.value}
			/>
			<ISlider
				range={true}
				minGap={10}
				ariaLabel="Top"
				labels={{ start: "Top start", end: "Top end" }}
				v-model:start={topStart.value}
				v-model:end={topEnd.value}
			/>
			<ISlider
				range={true}
				minGap={15}
				step={10}
				ariaLabel="Uneven"
				labels={{ start: "Uneven start", end: "Uneven end" }}
				v-model:start={unevenStart.value}
				v-model:end={unevenEnd.value}
			/>
			<ISlider ariaLabel="Above" v-model:value={above.value} />
			<ISlider step={5} ariaLabel="Between" v-model:value={between.value} />
			<ISlider min={-20} max={-10} ariaLabel="Negative" />
			<output>{`${String(lowest.value)} to ${String(highest.value)}`}</output>
			<button
				type="button"
				onClick={() => {
					lowest.value = 70;
				}}
			>
				Parent
			</button>
		</div>
	);
}
