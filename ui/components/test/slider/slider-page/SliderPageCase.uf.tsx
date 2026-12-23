// A page that has the last word. It holds "Volume" at 60 or less and the high end of "Price" at 85 or
// less, takes no change to "Fixed", and moves all three to another scale. The `<output>` shows what the
// page holds and what each `commit` said.
import { ref, watch } from "@uxfront/unframework";

import ISlider from "../../../src/components/slider/styled/ISlider.uf.tsx";

const MOST_VOLUME = 60;
const HIGHEST_PRICE = 85;
const FIXED = 50;

interface Saved {
	value: number;
	start: number;
	end: number;
}

export default function SliderPageCase() {
	const min = ref(0);
	const max = ref(100);
	const step = ref(1);
	const volume = ref(50);
	const lowest = ref(20);
	const highest = ref(80);
	const fixed = ref(FIXED);
	const saved = ref("");
	const save = (detail: Saved) => {
		saved.value += ` ${String(detail.start)}-${String(detail.end)}`;
	};
	watch(
		() => volume.value,
		(next) => {
			if (next > MOST_VOLUME && max.value === 100) {
				volume.value = MOST_VOLUME;
			}
		},
	);
	watch(
		() => highest.value,
		(next) => {
			if (next > HIGHEST_PRICE && max.value === 100) {
				highest.value = HIGHEST_PRICE;
			}
		},
	);
	watch(
		() => fixed.value,
		(next) => {
			if (next !== FIXED) {
				fixed.value = FIXED;
			}
		},
	);
	return (
		<div>
			<form aria-label="Filters" style={{ width: "300px" }}>
				<ISlider
					name="volume"
					ariaLabel="Volume"
					min={min.value}
					max={max.value}
					step={step.value}
					v-model:value={volume.value}
					onCommit={save}
				/>
				<ISlider
					name="price"
					range={true}
					ariaLabel="Price"
					labels={{ start: "Lowest price", end: "Highest price" }}
					min={min.value}
					max={max.value}
					step={step.value}
					v-model:start={lowest.value}
					v-model:end={highest.value}
					onCommit={save}
				/>
				<ISlider name="fixed" ariaLabel="Fixed" v-model:value={fixed.value} onCommit={save} />
			</form>
			<output>
				{`${String(volume.value)}, ${String(lowest.value)} to ${String(highest.value)}, ${String(fixed.value)}, saved${saved.value}`}
			</output>
			<button
				type="button"
				onClick={() => {
					max.value = 200;
					volume.value = 150;
					highest.value = 150;
				}}
			>
				Raise the top
			</button>
			<button
				type="button"
				onClick={() => {
					min.value = -100;
					volume.value = -50;
					lowest.value = -50;
				}}
			>
				Lower the bottom
			</button>
			<button
				type="button"
				onClick={() => {
					max.value = 40;
				}}
			>
				Shrink
			</button>
			<button
				type="button"
				onClick={() => {
					// 59, 24 and 80 are on both scales, but not on the one between, with the new `min` and the old `step`.
					min.value = 3;
					step.value = 7;
					volume.value = 59;
					lowest.value = 24;
				}}
			>
				Coarse
			</button>
			<button
				type="button"
				onClick={() => {
					min.value = 0;
					max.value = 100;
					step.value = 1;
				}}
			>
				Put back
			</button>
		</div>
	);
}
