import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SelectRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

/**
 * The field restyled by a class that sets its tokens, a rounder field in the primary color, with a
 * globe in the `leading` slot and the `selected` slot reading "Ship to" before the country.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectRestyleTrigger() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[16rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-trigger" label="Restyled trigger">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-trigger"
								class="restyle-trigger"
								options={countries}
								nativeOnTouch={false}
								v-model:value={value.value}
							>
								{{
									leading: () => (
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
											<path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
										</svg>
									),
									selected: (scope) => <>Ship to {scope.selected[0]?.label}</>,
								}}
							</ISelect>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
