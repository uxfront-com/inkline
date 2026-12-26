import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IColorPicker from "../styled/IColorPicker.uf.tsx";

// Room below the last field, so its panel opens whole in a frame as tall as the example.
/**
 * The same color in the five sizes, which it takes from its Field. The square and the tracks grow with it.
 *
 * @requires interactivity
 * @category Components/Forms/Color Picker
 */
export default function ColorPickerSizes() {
	const color = ref("#3b82f6");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<IField id="brand-xs" label="Brand color, xs" size="xs">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
			<IField id="brand-sm" label="Brand color, sm" size="sm">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
			<IField id="brand-md" label="Brand color, md" size="md">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
			<IField id="brand-lg" label="Brand color, lg" size="lg">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
			<IField id="brand-xl" label="Brand color, xl" size="xl">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
