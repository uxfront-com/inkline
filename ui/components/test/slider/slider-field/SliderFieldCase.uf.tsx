// A range in a Field with a hint and an error, and a value in one that's disabled. "Fix it" takes the
// error away.
import { ref } from "@uxfront/unframework";

import IField from "../../../src/components/field/styled/IField.uf.tsx";
import ISlider from "../../../src/components/slider/styled/ISlider.uf.tsx";

export default function SliderFieldCase() {
	const error = ref("Pick a wider range");
	return (
		<div>
			<IField id="price" label="Price" hint="For one night" error={error.value} size="lg">
				{{
					default: (control) => (
						<ISlider
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							disabled={control.disabled}
							size={control.size}
							range={true}
							ariaLabelledby="price-label"
							labels={{ start: "Lowest price", end: "Highest price" }}
						/>
					),
				}}
			</IField>
			<IField id="distance" label="Distance" disabled={true}>
				{{
					default: (control) => (
						<ISlider
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							disabled={control.disabled}
							size={control.size}
						/>
					),
				}}
			</IField>
			<button
				type="button"
				onClick={() => {
					error.value = "";
				}}
			>
				Fix it
			</button>
		</div>
	);
}
