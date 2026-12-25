import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IColorPicker from "../styled/IColorPicker.uf.tsx";
import type { ColorSwatch } from "../types.ts";

const brand: Array<ColorSwatch> = [
	{ value: "#3b82f6", label: "Sky" },
	{ value: "#16a34a", label: "Leaf" },
	{ value: "#ea580c", label: "Clay" },
	{ value: "#9333ea", label: "Plum" },
	{ value: "#18181b", label: "Ink" },
	{ value: "#ffffff", label: "Paper" },
];

/**
 * A brand's own colors under the panel, by name. People can use one as it is, or start from it.
 *
 * @requires interactivity
 * @category Components/Forms/Color Picker
 */
export default function ColorPickerSwatches() {
	const accent = ref("#16a34a");

	return (
		<div class="_width:full _max-width:[20rem]">
			<IField id="accent" label="Accent color">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							swatches={brand}
							v-model:value={accent.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
