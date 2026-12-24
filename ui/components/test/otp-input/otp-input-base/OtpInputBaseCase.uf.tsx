// A harness parent for the headless pair: a root with no cells, around the control,
// whose value it binds and shows. It emits `complete` with the code and `focus` and `blur`.
import { defineEmits, ref } from "@uxfront/unframework";

import IOtpInputBase from "../../../src/components/otp-input/headless/IOtpInputBase.uf.tsx";
import IOtpInputControlBase from "../../../src/components/otp-input/headless/IOtpInputControlBase.uf.tsx";

export default function OtpInputBaseCase({ initial = "" }: { initial?: string }) {
	const emit = defineEmits<{ complete: [code: string]; focus: []; blur: [] }>();
	const value = ref(initial);
	return (
		<div>
			<label for="base-code">Door code</label>
			<IOtpInputBase length={4} class="door" onComplete={(code: string) => emit("complete", code)}>
				<IOtpInputControlBase
					id="base-code"
					name="door"
					autocomplete="off"
					class="door-control"
					ariaDescribedby="base-hint"
					required={true}
					v-model:value={value.value}
					onFocus={() => emit("focus")}
					onBlur={() => emit("blur")}
				/>
			</IOtpInputBase>
			<p id="base-hint">The 4 digits on your booking.</p>
			<output>{value.value}</output>
		</div>
	);
}
