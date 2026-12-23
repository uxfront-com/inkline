import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISlider from "../styled/ISlider.uf.tsx";

/**
 * The five sizes, each at 60. The part people press is at least 24px tall at every size, and 44px on
 * a touch screen.
 *
 * @category Components/Forms/Slider
 */
export default function SliderSizes() {
	const xs = ref(60);
	const sm = ref(60);
	const md = ref(60);
	const lg = ref(60);
	const xl = ref(60);
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _width:full _max-width:[24rem] _font-size:sm">
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="sizes-xs" class="_flex-shrink:[0] _width:[2rem]">
					xs
				</label>
				<ISlider id="sizes-xs" size="xs" v-model:value={xs.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="sizes-sm" class="_flex-shrink:[0] _width:[2rem]">
					sm
				</label>
				<ISlider id="sizes-sm" size="sm" v-model:value={sm.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="sizes-md" class="_flex-shrink:[0] _width:[2rem]">
					md
				</label>
				<ISlider id="sizes-md" size="md" v-model:value={md.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="sizes-lg" class="_flex-shrink:[0] _width:[2rem]">
					lg
				</label>
				<ISlider id="sizes-lg" size="lg" v-model:value={lg.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="sizes-xl" class="_flex-shrink:[0] _width:[2rem]">
					xl
				</label>
				<ISlider id="sizes-xl" size="xl" v-model:value={xl.value} />
			</div>
		</div>
	);
}
