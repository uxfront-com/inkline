import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IColorPicker from "../styled/IColorPicker.uf.tsx";

// Room below the last field, so its panel opens whole in a frame as tall as the example.
/**
 * An empty Color Picker, a color the page refuses, with its reason, a disabled one, and a read-only one,
 * which people can still focus and copy.
 *
 * @requires interactivity
 * @category Components/Forms/Color Picker
 */
export default function ColorPickerStates() {
	const empty = ref("");
	const refused = ref("#fde047");
	const disabled = ref("#a1a1aa");
	const readonly = ref("#3b82f6");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<IField id="state-empty" label="Accent color">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={empty.value}
						/>
					),
				}}
			</IField>
			<IField
				id="state-invalid"
				label="Text color"
				error={
					refused.value === "#fde047"
						? "Too light to read on white, so pick a darker one"
						: undefined
				}
			>
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={refused.value}
						/>
					),
				}}
			</IField>
			<IField id="state-disabled" label="Border color" disabled={true}>
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:value={disabled.value}
						/>
					),
				}}
			</IField>
			<IField id="state-readonly" label="Brand color">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							readonly={true}
							v-model:value={readonly.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
