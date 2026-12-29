import "virtual:styleframe.css";
import ICheckbox from "../../checkbox/styled/ICheckbox.uf.tsx";
import ICheckboxGroup from "../../checkbox/styled/ICheckboxGroup.uf.tsx";
import IColorPicker from "../../color-picker/styled/IColorPicker.uf.tsx";
import ICombobox from "../../combobox/styled/ICombobox.uf.tsx";
import IDatePicker from "../../date-picker/styled/IDatePicker.uf.tsx";
import IFileUpload from "../../file-upload/styled/IFileUpload.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import INumberInput from "../../number-input/styled/INumberInput.uf.tsx";
import IOtpInput from "../../otp-input/styled/IOtpInput.uf.tsx";
import IRadioGroup from "../../radio/styled/IRadioGroup.uf.tsx";
import ISelect from "../../select/styled/ISelect.uf.tsx";
import ISlider from "../../slider/styled/ISlider.uf.tsx";
import ISwitch from "../../switch/styled/ISwitch.uf.tsx";
import ITextarea from "../../textarea/styled/ITextarea.uf.tsx";
import ITimePicker from "../../time-picker/styled/ITimePicker.uf.tsx";
import IToggleGroup from "../../toggle-group/styled/IToggleGroup.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";

const OPTIONS = [
	{ value: "a", label: "A" },
	{ value: "b", label: "B" },
];

/**
 * Every form control Inkline has, in one form the browser sends itself. It's for a test of what each
 * control posts, so it's on no page.
 *
 * @requires interactivity
 * @category Components/Forms/Form
 */
export default function FormControls() {
	return (
		<IForm id="form" action="/sent" method="post" enctype="multipart/form-data">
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
			{/* A native button, since a Button sends no name and value of its own. */}
			<button id="send" type="submit" name="how" value="now">
				Send
			</button>
		</IForm>
	);
}
