import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

/**
 * Disabled in a disabled Field, read-only, and invalid in a Field with an error. A read-only one
 * opens nothing and keeps its value in its form.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectStates() {
	const disabled = ref("fr");
	const readonly = ref("fr");
	const invalid = ref("");

	return (
		<div class="_display:grid _gap:md _width:full _max-width:[20rem] _margin-inline:[auto] _padding-bottom:[15rem]">
			<IField id="state-disabled" label="Disabled" disabled={true}>
				{{
					default: (control) => (
						<ISelect
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="state-disabled"
							options={countries}
							v-model:value={disabled.value}
						/>
					),
				}}
			</IField>
			<IField id="state-readonly" label="Read-only">
				{{
					default: (control) => (
						<ISelect
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="state-readonly"
							options={countries}
							readonly={true}
							v-model:value={readonly.value}
						/>
					),
				}}
			</IField>
			<IField id="state-invalid" label="Invalid" error="Pick a country we ship to.">
				{{
					default: (control) => (
						<ISelect
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="state-invalid"
							options={countries}
							placeholder="Choose a country"
							v-model:value={invalid.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
