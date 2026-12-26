import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IColorPicker from "../styled/IColorPicker.uf.tsx";

// Room below the field, so its panel opens whole in a frame as tall as the example.
/**
 * A Color Picker for a brand color, in a form that sends it as `brand`, with every other prop left to its
 * default.
 *
 * @requires interactivity
 * @category Components/Forms/Color Picker
 */
export default function ColorPickerPlayground() {
	const color = ref("#3b82f6");

	return (
		<form class="_width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<IField id="playground" label="Brand color">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="brand"
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
		</form>
	);
}
