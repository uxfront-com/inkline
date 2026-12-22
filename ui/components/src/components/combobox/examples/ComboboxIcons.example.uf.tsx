import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { labelIcons, labels } from "./options";

/**
 * An icon for each label, through the `icon` slot: in the panel, before the picked value and in each tag.
 * Each one is hidden from assistive technologies, so the label alone names its option.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxIcons() {
	const one = ref("feature");
	const several = ref<Array<string>>(["bug", "docs"]);

	return (
		<div class="_display:grid _gap:md _width:full _max-width:[20rem] _margin-inline:[auto] _padding-bottom:[18rem]">
			<IField id="icons-type" label="Type">
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="icons-type"
							options={labels}
							placeholder="Type a label"
							v-model:value={one.value}
						>
							{{
								icon: (scope) => (
									<svg
										viewBox="0 0 24 24"
										width="1em"
										height="1em"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
									>
										<path d={labelIcons[scope.option.value]} />
									</svg>
								),
							}}
						</ICombobox>
					),
				}}
			</IField>
			<IField id="icons-labels" label="Labels">
				{{
					default: (control) => (
						<ICombobox
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="icons-labels"
							multiple={true}
							options={labels}
							placeholder="Type a label"
							v-model:value={several.value}
						>
							{{
								icon: (scope) => (
									<svg
										viewBox="0 0 24 24"
										width="1em"
										height="1em"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
									>
										<path d={labelIcons[scope.option.value]} />
									</svg>
								),
							}}
						</ICombobox>
					),
				}}
			</IField>
		</div>
	);
}
