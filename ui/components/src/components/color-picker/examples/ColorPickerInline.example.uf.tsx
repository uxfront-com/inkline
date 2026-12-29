import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IColorPicker from "../styled/IColorPicker.uf.tsx";

/**
 * The panel in the page, with no button and no popup. The value follows every move, and `commit` fires once
 * at the end of one, so it's the one to save on.
 *
 * @requires interactivity
 * @category Components/Forms/Color Picker
 */
export default function ColorPickerInline() {
	const theme = ref("#3b82f6");
	const saved = ref("#3b82f6");

	return (
		<div class="_display:flex _flex-direction:column _gap:sm _width:full _max-width:[20rem] _font-size:sm">
			<IField id="theme" label="Theme color">
				{{
					default: (control) => (
						<IColorPicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							inline={true}
							onCommit={(next: string) => {
								saved.value = next;
							}}
							v-model:value={theme.value}
						/>
					),
				}}
			</IField>
			<p class="_margin:0">
				Now <code>{theme.value || "none"}</code>, saved <code>{saved.value || "none"}</code>
			</p>
		</div>
	);
}
