import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * Disabled in a disabled Field, read-only, and invalid in a Field with an error. A read-only one opens
 * nothing and keeps its value in its form.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxStates() {
	const disabled = ref("fr");
	const readonly = ref("fr");
	const invalid = ref("");

	return (
		<div class="_display:grid _gap:md _width:full _max-width:[20rem] _margin-inline:[auto] _padding-bottom:[18rem]">
			<IField id="state-disabled" label="Disabled" disabled={true}>
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="state-disabled"
							options={nations}
							v-model:value={disabled.value}
						/>
					),
				}}
			</IField>
			<IField id="state-readonly" label="Read-only">
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="state-readonly"
							options={nations}
							readonly={true}
							v-model:value={readonly.value}
						/>
					),
				}}
			</IField>
			<IField id="state-invalid" label="Invalid" error="Pick a country we ship to.">
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="state-invalid"
							options={nations}
							placeholder="Type a country"
							v-model:value={invalid.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
