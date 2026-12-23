import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISlider from "../styled/ISlider.uf.tsx";
import { arabic } from "./format";

/**
 * A price range in Arabic. It runs from right to left, and so do its Left and Right keys.
 *
 * @category Components/Forms/Slider
 */
export default function SliderLanguages() {
	const lowest = ref(20);
	const highest = ref(80);
	return (
		<div
			dir="rtl"
			lang="ar"
			class="_display:flex _flex-direction:column _gap:2xs _width:full _max-width:[24rem] _font-size:sm"
		>
			<div class="_display:flex _justify-content:[space-between] _gap:sm">
				<span id="languages-price" class="_font-weight:medium">
					السعر
				</span>
				<span>{`من ${arabic(lowest.value)} إلى ${arabic(highest.value)} دولارًا`}</span>
			</div>
			<ISlider
				range={true}
				minGap={10}
				ariaLabelledby="languages-price"
				labels={{ start: "أدنى سعر", end: "أعلى سعر" }}
				valueText={{
					start: `${arabic(lowest.value)} دولارًا`,
					end: `${arabic(highest.value)} دولارًا`,
				}}
				v-model:start={lowest.value}
				v-model:end={highest.value}
			/>
		</div>
	);
}
