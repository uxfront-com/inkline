import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * A required Combobox in a form, with France picked. Send shows what the form submits under the
 * Combobox's `name`, and Reset puts France back.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxForm() {
	const value = ref("fr");
	const sent = ref("");

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<form
				class="_display:flex _flex-direction:column _gap:sm _width:full _max-width:[20rem]"
				onSubmit={(event: SubmitEvent) => {
					event.preventDefault();
					const form = event.currentTarget as HTMLFormElement;
					sent.value = new FormData(form)
						.getAll("form-country")
						.filter((entry) => typeof entry === "string")
						.join(", ");
				}}
				onReset={() => {
					sent.value = "";
				}}
			>
				<IField id="form-country" label="Country" required={true}>
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="form-country"
								options={nations}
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
