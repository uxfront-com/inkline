import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { topics } from "./options";

/**
 * `creatable` ends the list with an option that adds what people typed. The page adds it to its options
 * from `create`, so people find it again.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxCreatable() {
	const list = ref([...topics]);
	const value = ref<Array<string>>(["accessibility"]);

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="creatable-topics" label="Topics">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="creatable-topics"
								multiple={true}
								creatable={true}
								options={list.value}
								placeholder="Type a topic"
								onCreate={(text: string) => {
									list.value = [...list.value, { value: text, label: text }];
								}}
								v-model:value={value.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
