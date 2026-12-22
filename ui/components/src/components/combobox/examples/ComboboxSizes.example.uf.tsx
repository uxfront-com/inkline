import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * The five sizes, from `xs` to `xl`, each with France picked as a tag, so the tags and the panel follow
 * the field.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxSizes() {
	const xs = ref<Array<string>>(["fr"]);
	const sm = ref<Array<string>>(["fr"]);
	const md = ref<Array<string>>(["fr"]);
	const lg = ref<Array<string>>(["fr"]);
	const xl = ref<Array<string>>(["fr"]);

	return (
		<div class="_display:grid _gap:md _width:full _max-width:[20rem] _margin-inline:[auto] _padding-bottom:[18rem]">
			<IField id="size-xs" label="xs" size="xs">
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="size-xs"
							multiple={true}
							options={nations}
							placeholder="Type a country"
							v-model:value={xs.value}
						/>
					),
				}}
			</IField>
			<IField id="size-sm" label="sm" size="sm">
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="size-sm"
							multiple={true}
							options={nations}
							placeholder="Type a country"
							v-model:value={sm.value}
						/>
					),
				}}
			</IField>
			<IField id="size-md" label="md" size="md">
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="size-md"
							multiple={true}
							options={nations}
							placeholder="Type a country"
							v-model:value={md.value}
						/>
					),
				}}
			</IField>
			<IField id="size-lg" label="lg" size="lg">
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="size-lg"
							multiple={true}
							options={nations}
							placeholder="Type a country"
							v-model:value={lg.value}
						/>
					),
				}}
			</IField>
			<IField id="size-xl" label="xl" size="xl">
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="size-xl"
							multiple={true}
							options={nations}
							placeholder="Type a country"
							v-model:value={xl.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
