import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IColorPicker from "../styled/IColorPicker.uf.tsx";

// Room below the field, so its panel opens whole in a frame as tall as the example.
/**
 * A required color in a Field, with what its form sends. Save stops at an empty field or text that isn't a
 * color and says why, and Reset puts the first color back.
 *
 * @requires interactivity
 * @category Components/Forms/Color Picker
 */
export default function ColorPickerForm() {
	const color = ref("#3b82f6");
	const sent = ref("");

	return (
		<form
			class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[24rem] _font-size:sm"
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				const data = new FormData(event.currentTarget as HTMLFormElement);
				sent.value = `brand=${data.get("brand") as string}`;
			}}
			onReset={() => {
				sent.value = "";
			}}
		>
			<IField
				id="brand"
				label="Brand color"
				hint="We use it for your buttons and links."
				required={true}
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
							name="brand"
							v-model:value={color.value}
						/>
					),
				}}
			</IField>
			<div class="_display:flex _gap:xs">
				<IButton type="submit" color="primary" label="Save" />
				<IButton type="reset" variant="outline" label="Reset" />
			</div>
			<p class="_margin:0" role="status">
				{sent.value}
			</p>
		</form>
	);
}
