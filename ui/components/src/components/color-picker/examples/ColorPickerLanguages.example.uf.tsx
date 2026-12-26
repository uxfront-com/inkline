import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IColorPicker from "../styled/IColorPicker.uf.tsx";
import { arabic, german } from "./labels";

// Room below the last field, so its panel opens whole in a frame as tall as the example.
/**
 * One color in German, and in Arabic from right to left. `locale` sets the numbers, and `labels` the words
 * and the order a color's name puts them in. The square and the tracks never mirror.
 *
 * @requires interactivity
 * @category Components/Forms/Color Picker
 */
export default function ColorPickerLanguages() {
	const color = ref("#3b82f6");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<div lang="de-DE" dir="ltr">
				<IField id="color-de" label="Markenfarbe">
					{{
						default: (control) => (
							<IColorPicker
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								locale="de-DE"
								labels={german}
								v-model:value={color.value}
							/>
						),
					}}
				</IField>
			</div>
			<div lang="ar-EG" dir="rtl">
				<IField id="color-ar" label="لون العلامة التجارية">
					{{
						default: (control) => (
							<IColorPicker
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								locale="ar-EG"
								labels={arabic}
								v-model:value={color.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
