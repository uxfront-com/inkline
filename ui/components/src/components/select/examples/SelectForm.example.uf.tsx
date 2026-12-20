import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

/**
 * A required multiple Select in a form, with France picked. Send shows what the form submits under
 * the Select's `name`, and Reset puts France back.
 *
 * @category Components/Forms/Select
 */
export default function SelectForm() {
	const value = ref<Array<string>>(["fr"]);
	const sent = ref("");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[13rem]">
			<form
				class="_display:flex _flex-direction:column _gap:sm _width:full _max-width:[20rem]"
				onSubmit={(event: SubmitEvent) => {
					event.preventDefault();
					const form = event.currentTarget as HTMLFormElement;
					sent.value = new FormData(form)
						.getAll("form-countries")
						.filter((entry) => typeof entry === "string")
						.join(", ");
				}}
				onReset={() => {
					sent.value = "";
				}}
			>
				<IField id="form-countries" label="Countries" required={true}>
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="form-countries"
								multiple={true}
								options={countries}
								nativeOnTouch={false}
								v-model:value={value.value}
							/>
						),
					}}
				</IField>
				<div class="_display:flex _gap:xs">
					<IButton type="submit" color="primary" label="Send" />
					<IButton type="reset" variant="outline" label="Reset" />
				</div>
				<p class="_margin:0 _font-size:sm" role="status">
					{sent.value ? `Sent: ${sent.value}` : ""}
				</p>
			</form>
		</div>
	);
}
