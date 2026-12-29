// Every form control in one Form, none of them bound, in a page that finds each of them wrong.
import { ref } from "@uxfront/unframework";

import ICheckbox from "../../../src/components/checkbox/styled/ICheckbox.uf.tsx";
import ICheckboxGroup from "../../../src/components/checkbox/styled/ICheckboxGroup.uf.tsx";
import IColorPicker from "../../../src/components/color-picker/styled/IColorPicker.uf.tsx";
import ICombobox from "../../../src/components/combobox/styled/ICombobox.uf.tsx";
import IDatePicker from "../../../src/components/date-picker/styled/IDatePicker.uf.tsx";
import IFileUpload from "../../../src/components/file-upload/styled/IFileUpload.uf.tsx";
import IForm from "../../../src/components/form/styled/IForm.uf.tsx";
import type { FormError } from "../../../src/components/form/types.ts";
import IInput from "../../../src/components/input/styled/IInput.uf.tsx";
import INumberInput from "../../../src/components/number-input/styled/INumberInput.uf.tsx";
import IOtpInput from "../../../src/components/otp-input/styled/IOtpInput.uf.tsx";
import IRadioGroup from "../../../src/components/radio/styled/IRadioGroup.uf.tsx";
import ISelect from "../../../src/components/select/styled/ISelect.uf.tsx";
import ISlider from "../../../src/components/slider/styled/ISlider.uf.tsx";
import ISwitch from "../../../src/components/switch/styled/ISwitch.uf.tsx";
import ITextarea from "../../../src/components/textarea/styled/ITextarea.uf.tsx";
import ITimePicker from "../../../src/components/time-picker/styled/ITimePicker.uf.tsx";
import IToggleGroup from "../../../src/components/toggle-group/styled/IToggleGroup.uf.tsx";
import { CONTROLS } from "./controls";

const OPTIONS = [
	{ value: "a", label: "A" },
	{ value: "b", label: "B" },
];

export default function ControlsCase() {
	const errors = ref<Array<FormError>>([]);
	const checks = ref("");

	return (
		<div>
			<IForm
				id="form"
				v-model:errors={errors.value}
				onCheck={(name: string) => {
					checks.value = `${checks.value}${name} `;
				}}
				onSubmit={(event: SubmitEvent) => {
					event.preventDefault();
					errors.value = CONTROLS.map((name) => ({ name, message: `Fix ${name}` }));
				}}
			>
				<IInput id="input" name="input" ariaLabel="input" />
				<ITextarea id="textarea" name="textarea" ariaLabel="textarea" />
				<INumberInput id="number" name="number" ariaLabel="number" />
				<IOtpInput id="otp" name="otp" ariaLabel="otp" />
				<ICheckbox id="checkbox" name="checkbox" value="yes" label="checkbox" />
				<ICheckboxGroup id="checks" name="checks" legend="checks" options={OPTIONS} />
				<IRadioGroup id="radio" name="radio" legend="radio" options={OPTIONS} />
				<ISwitch id="switch" name="switch" label="switch" />
				<ISelect id="select" name="select" ariaLabel="select" options={OPTIONS} />
				<ICombobox id="combo" name="combo" ariaLabel="combo" options={OPTIONS} />
				<IToggleGroup id="toggle" name="toggle" label="toggle" options={OPTIONS} />
				<ISlider id="slider" name="slider" ariaLabel="slider" />
				<IDatePicker id="date" name="date" ariaLabel="date" />
				<ITimePicker id="time" name="time" ariaLabel="time" />
				<IColorPicker id="color" name="color" ariaLabel="color" />
				<IFileUpload id="file" name="file" ariaLabel="file" />
				<button id="send" type="submit">
					Send
				</button>
				<button id="reset" type="reset">
					Reset
				</button>
			</IForm>
			<output id="checked">{checks.value}</output>
		</div>
	);
}
