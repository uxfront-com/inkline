import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./ComboboxRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { nations } from "./options";

/**
 * The toggle restyled by a class that sets its tokens, larger and in the primary color, with two
 * chevrons in the `arrow` slot.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxRestyleToggle() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _width:full _padding-bottom:[18rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-toggle" label="Restyled toggle">
					{{
						default: (control) => (
							<ICombobox
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-toggle"
								class="restyle-toggle"
								options={nations}
								placeholder="Type a country"
								v-model:value={value.value}
							>
								{{
									arrow: () => (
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
											<path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
										</svg>
									),
								}}
							</ICombobox>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
