// The five controls that go back to their first value with their form, each bound to the page or not.
// `scenario` picks which: `bound` starts each with a value the page holds and shows under the form, and
// `unbound` starts each empty.
import { ref } from "@uxfront/unframework";

import ICheckbox from "../../../src/components/checkbox/styled/ICheckbox.uf.tsx";
import ICheckboxGroup from "../../../src/components/checkbox/styled/ICheckboxGroup.uf.tsx";
import IInput from "../../../src/components/input/styled/IInput.uf.tsx";
import IOtpInput from "../../../src/components/otp-input/styled/IOtpInput.uf.tsx";
import IRadioGroup from "../../../src/components/radio/styled/IRadioGroup.uf.tsx";
import ISwitch from "../../../src/components/switch/styled/ISwitch.uf.tsx";

const OPTIONS = [
	{ value: "a", label: "A" },
	{ value: "b", label: "B" },
	{ value: "c", label: "C" },
];

export default function FormResetCase({ scenario = "bound" }: { scenario?: string }) {
	const text = ref("Ada");
	const code = ref("12");
	const box = ref(true);
	const boxes = ref<Array<string>>(["b"]);
	const radio = ref<string | undefined>("b");
	const toggle = ref(true);

	return (
		<div>
			<form id="form">
				{scenario === "bound" ? (
					<div>
						<IInput name="input" ariaLabel="input" v-model:value={text.value} />
						<IOtpInput name="otp" ariaLabel="otp" v-model:value={code.value} />
						<ICheckbox name="checkbox" label="checkbox" v-model:checked={box.value} />
						<ICheckboxGroup
							name="checks"
							legend="checks"
							options={OPTIONS}
							v-model:value={boxes.value}
						/>
						<IRadioGroup
							name="radio"
							legend="radio"
							options={OPTIONS}
							v-model:value={radio.value}
						/>
						<ISwitch name="switch" label="switch" v-model:checked={toggle.value} />
					</div>
				) : (
					<div>
						<IInput name="input" ariaLabel="input" />
						<IOtpInput name="otp" ariaLabel="otp" />
						<ICheckbox name="checkbox" label="checkbox" />
						<ICheckboxGroup name="checks" legend="checks" options={OPTIONS} />
						<IRadioGroup name="radio" legend="radio" options={OPTIONS} />
						<ISwitch name="switch" label="switch" />
					</div>
				)}
				<button type="reset">Reset</button>
			</form>
			<output>
				{`${text.value}|${code.value}|${box.value}|${boxes.value.join("+")}|${radio.value}|${toggle.value}`}
			</output>
		</div>
	);
}
