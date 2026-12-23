import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISlider from "../styled/ISlider.uf.tsx";

/**
 * The nine colors, each at 60.
 *
 * @category Components/Forms/Slider
 */
export default function SliderColors() {
	const primary = ref(60);
	const secondary = ref(60);
	const success = ref(60);
	const info = ref(60);
	const warning = ref(60);
	const error = ref(60);
	const neutral = ref(60);
	const light = ref(60);
	const dark = ref(60);
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _width:full _max-width:[24rem] _font-size:sm">
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="colors-primary" class="_flex-shrink:[0] _width:[5rem]">
					primary
				</label>
				<ISlider id="colors-primary" color="primary" v-model:value={primary.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="colors-secondary" class="_flex-shrink:[0] _width:[5rem]">
					secondary
				</label>
				<ISlider id="colors-secondary" color="secondary" v-model:value={secondary.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="colors-success" class="_flex-shrink:[0] _width:[5rem]">
					success
				</label>
				<ISlider id="colors-success" color="success" v-model:value={success.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="colors-info" class="_flex-shrink:[0] _width:[5rem]">
					info
				</label>
				<ISlider id="colors-info" color="info" v-model:value={info.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="colors-warning" class="_flex-shrink:[0] _width:[5rem]">
					warning
				</label>
				<ISlider id="colors-warning" color="warning" v-model:value={warning.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="colors-error" class="_flex-shrink:[0] _width:[5rem]">
					error
				</label>
				<ISlider id="colors-error" color="error" v-model:value={error.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="colors-neutral" class="_flex-shrink:[0] _width:[5rem]">
					neutral
				</label>
				<ISlider id="colors-neutral" color="neutral" v-model:value={neutral.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="colors-light" class="_flex-shrink:[0] _width:[5rem]">
					light
				</label>
				<ISlider id="colors-light" color="light" v-model:value={light.value} />
			</div>
			<div class="_display:flex _align-items:center _gap:sm">
				<label for="colors-dark" class="_flex-shrink:[0] _width:[5rem]">
					dark
				</label>
				<ISlider id="colors-dark" color="dark" v-model:value={dark.value} />
			</div>
		</div>
	);
}
