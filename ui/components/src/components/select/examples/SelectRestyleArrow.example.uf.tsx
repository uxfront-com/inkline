import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SelectRestyle.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

/**
 * The arrow restyled by a class that sets its tokens, larger and in the primary color, with an up-
 * and-down chevron in the `arrow` slot.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectRestyleArrow() {
	const value = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[16rem]">
			<div class="_width:full _max-width:[20rem]">
				<IField id="restyle-arrow" label="Restyled arrow">
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="restyle-arrow"
								class="restyle-arrow"
								options={countries}
								nativeOnTouch={false}
								v-model:value={value.value}
							>
								{{
									arrow: () => (
										<svg
											viewBox="0 0 24 24"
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
							</ISelect>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
