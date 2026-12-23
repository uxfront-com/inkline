// A harness parent, a form around three sliders. "Volume" is a value from 100 to 200, "Price" a range
// with a gap of 10 and marks, and "Unbound" has no model. An `<output>` shows the bound values, how
// many times `commit` fired, and what it last said, so a spec can tell an update from a save. "Parent"
// changes every bound value. Disabled, it has no marks, since axe asks their dimmed labels for a contrast
// that WCAG 1.4.3 doesn't ask of a disabled control.
import { ref } from "@uxfront/unframework";

import ISlider from "../../../src/components/slider/styled/ISlider.uf.tsx";

interface Saved {
	value: number;
	start: number;
	end: number;
}

export default function SliderCase({
	dir = "ltr",
	orientation = "horizontal",
	size = "md",
	disabled = false,
	invalid = false,
	low = 20,
	high = 80,
	minGap = 10,
}: {
	dir?: "ltr" | "rtl";
	orientation?: "horizontal" | "vertical";
	size?: "xs" | "sm" | "md" | "lg" | "xl";
	disabled?: boolean;
	invalid?: boolean;
	low?: number;
	high?: number;
	minGap?: number;
}) {
	const volume = ref(150);
	const lowest = ref(low);
	const highest = ref(high);
	const commits = ref(0);
	const saved = ref("");
	const save = (detail: Saved) => {
		commits.value += 1;
		saved.value = `${String(detail.value)} ${String(detail.start)} ${String(detail.end)}`;
	};
	return (
		<div dir={dir}>
			<form aria-label="Filters" style={{ width: "300px" }}>
				<label for="volume">Volume</label>
				<ISlider
					id="volume"
					name="volume"
					min={100}
					max={200}
					orientation={orientation}
					size={size}
					disabled={disabled}
					valueText={`${String(volume.value)} dB`}
					ariaInvalid={invalid}
					ariaDescribedby={invalid ? "volume-error" : undefined}
					v-model:value={volume.value}
					onCommit={save}
				/>
				{invalid ? <p id="volume-error">Pick 140 dB or less</p> : null}
				<ISlider
					name="price"
					range={true}
					minGap={minGap}
					orientation={orientation}
					size={size}
					color="success"
					disabled={disabled}
					marks={
						disabled
							? []
							: [{ value: 0, label: "$0" }, { value: 50 }, { value: 100, label: "$100" }]
					}
					ariaLabel="Price"
					ariaInvalid={invalid}
					labels={{ start: "Lowest price", end: "Highest price" }}
					v-model:start={lowest.value}
					v-model:end={highest.value}
					onCommit={save}
				/>
				<ISlider
					name="unbound"
					orientation={orientation}
					size={size}
					disabled={disabled}
					ariaLabel="Unbound"
				/>
				<button type="reset">Reset</button>
			</form>
			<output>
				{`${String(volume.value)}, ${String(lowest.value)} to ${String(highest.value)}, ${String(commits.value)} saved: ${saved.value}`}
			</output>
			<button
				type="button"
				onClick={() => {
					volume.value = 120;
					lowest.value = 30;
					highest.value = 40;
				}}
			>
				Parent
			</button>
		</div>
	);
}
