import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./ComboboxRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../../select/styled/ISelect.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * One class on a Combobox and on a Select, which restyles the field, the panel, the options and the tags
 * of both, since they read the same tokens.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxRestyle() {
	const countries = ref<Array<string>>(["fr", "es"]);
	const country = ref("fr");

	return (
		<div class="_display:grid _gap:md _width:full _max-width:[20rem] _margin-inline:[auto] _padding-bottom:[18rem]">
			<IField id="restyle-combobox" label="Combobox">
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="restyle-combobox"
							class="brand-field"
							multiple={true}
							options={nations}
							placeholder="Type a country"
							v-model:value={countries.value}
						/>
					),
				}}
			</IField>
			<IField id="restyle-select" label="Select">
				{{
					default: (control) => (
						<ISelect
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="restyle-select"
							class="brand-field"
							options={nations}
							nativeOnTouch={false}
							v-model:value={country.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
