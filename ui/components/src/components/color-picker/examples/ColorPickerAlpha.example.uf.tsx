import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IColorPicker from "../styled/IColorPicker.uf.tsx";

// Room below the field, so its panel opens whole in a frame as tall as the example.
/**
 * A color with an opacity, on a track of its own. The value has it as its last two digits, and none once
 * the color is opaque.
 *
 * @requires interactivity
 * @category Components/Forms/Color Picker
 */
export default function ColorPickerAlpha() {
	const overlay = ref("#0f172a99");

	return (
		<div class="_display:flex _flex-direction:column _gap:sm _width:full _max-width:[20rem] _padding-bottom:[24rem] _font-size:sm">
			<IField id="overlay" label="Overlay color">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							alpha={true}
							v-model:value={overlay.value}
						/>
					),
				}}
			</IField>
			<p class="_margin:0">
				<code>{overlay.value || "none"}</code>
			</p>
		</div>
	);
}
