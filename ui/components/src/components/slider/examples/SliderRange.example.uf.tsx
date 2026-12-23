import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISlider from "../styled/ISlider.uf.tsx";

/**
 * A price range, named by the text above it. Its thumbs keep $10 between them, and each one has a
 * name.
 *
 * @category Components/Forms/Slider
 */
export default function SliderRange() {
	const lowest = ref(20);
	const highest = ref(80);
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _width:full _max-width:[24rem] _font-size:sm">
			<div class="_display:flex _justify-content:[space-between] _gap:sm">
				<span id="range-price" class="_font-weight:medium">
					Price
				</span>
				<span class="_font-variant-numeric:tabular-nums">{`$${String(lowest.value)} to $${String(highest.value)}`}</span>
			</div>
			<ISlider
				range={true}
				minGap={10}
				ariaLabelledby="range-price"
				labels={{ start: "Lowest price", end: "Highest price" }}
				valueText={{ start: `$${String(lowest.value)}`, end: `$${String(highest.value)}` }}
				v-model:start={lowest.value}
				v-model:end={highest.value}
			/>
		</div>
	);
}
