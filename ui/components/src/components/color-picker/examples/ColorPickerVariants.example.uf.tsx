import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IColorPicker from "../styled/IColorPicker.uf.tsx";

// Room below the last field, so its panel opens whole in a frame as tall as the example.
/**
 * The three variants, then the two colors that stay the same in both themes. `variant` and `color` style the
 * field, as they do an Input's, and the panel keeps the theme's own colors.
 *
 * @requires interactivity
 * @category Components/Forms/Color Picker
 */
export default function ColorPickerVariants() {
	const color = ref("#3b82f6");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<IField id="variant-default" label="Brand color, default">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="default"
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-soft" label="Brand color, soft">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="soft"
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-ghost" label="Brand color, ghost">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="ghost"
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
			<IField id="color-light" label="Brand color, light">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							color="light"
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
			<IField id="color-dark" label="Brand color, dark">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							color="dark"
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
