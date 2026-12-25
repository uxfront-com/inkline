// A harness parent. It renders the headless Color Picker's panel with no field around it, bound to a
// `value` that starts at `start`. `#commits` lists each `commit`, in order.
import { ref } from "@uxfront/unframework";

import IColorPickerPanelBase from "../../../src/components/color-picker/headless/IColorPickerPanelBase.uf.tsx";
import type { ColorSwatch } from "../../../src/components/color-picker/types.ts";

export interface ColorPickerPanelBaseCaseProps {
	start?: string;
	alpha?: boolean;
	swatches?: Array<ColorSwatch>;
}

export default function ColorPickerPanelBaseCase({
	start = "#3b82f6",
	alpha = false,
	swatches = [],
}: ColorPickerPanelBaseCaseProps) {
	const value = ref(start);
	const commits = ref<Array<string>>([]);

	return (
		<div>
			<IColorPickerPanelBase
				id="color"
				alpha={alpha}
				swatches={swatches}
				eyedropper={false}
				v-model:value={value.value}
				onCommit={(next: string) => {
					commits.value = [...commits.value, next];
				}}
			/>
			<output id="value">{value.value}</output>
			<output id="commits">{commits.value.join(" ")}</output>
		</div>
	);
}
