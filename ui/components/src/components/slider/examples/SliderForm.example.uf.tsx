import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import ISlider from "../styled/ISlider.uf.tsx";

/**
 * A distance and a price range, each in a Field, which gives it its label and its hint. A range is a
 * group, so the Field's label names it by its id, `<id>-label`. Save filters shows what the form
 * submits, with both prices under one name, and Reset puts the first values back.
 *
 * @category Components/Forms/Slider
 */
export default function SliderForm() {
	const distance = ref(5);
	const lowest = ref(20);
	const highest = ref(80);
	const saved = ref("");
	return (
		<form
			class="_display:flex _flex-direction:column _gap:lg _width:full _max-width:[24rem] _font-size:sm"
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				const data = new FormData(event.currentTarget as HTMLFormElement);
				const [from, to] = data.getAll("form-price") as Array<string>;
				saved.value = `Saved: up to ${data.get("form-distance") as string} km, $${from} to $${to}`;
			}}
			onReset={() => {
				saved.value = "";
			}}
		>
			<div class="_display:flex _justify-content:[space-between] _gap:sm">
				<IField
					id="form-distance"
					label="Distance"
					hint="From where you are now"
					class="_flex-grow:[1]"
				>
					{{
						default: (control) => (
							<ISlider
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								disabled={control.disabled}
								size={control.size}
								name="form-distance"
								min={1}
								max={50}
								valueText={`${String(distance.value)} km`}
								v-model:value={distance.value}
							/>
						),
					}}
				</IField>
				<span class="_flex-shrink:[0] _width:[5rem] _text-align:end _font-variant-numeric:tabular-nums">{`${String(distance.value)} km`}</span>
			</div>
			<div class="_display:flex _justify-content:[space-between] _gap:sm">
				<IField id="form-price" label="Price" hint="For one night" class="_flex-grow:[1]">
					{{
						default: (control) => (
							<ISlider
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								disabled={control.disabled}
								size={control.size}
								name="form-price"
								range={true}
								minGap={10}
								ariaLabelledby="form-price-label"
								labels={{ start: "Lowest price", end: "Highest price" }}
								valueText={{ start: `$${String(lowest.value)}`, end: `$${String(highest.value)}` }}
								v-model:start={lowest.value}
								v-model:end={highest.value}
							/>
						),
					}}
				</IField>
				<span class="_flex-shrink:[0] _width:[5rem] _text-align:end _font-variant-numeric:tabular-nums">{`$${String(lowest.value)} to $${String(highest.value)}`}</span>
			</div>
			<div class="_display:flex _gap:xs">
				<IButton type="submit" color="primary" label="Save filters" />
				<IButton type="reset" variant="outline" label="Reset" />
			</div>
			<p class="_margin:0" role="status">
				{saved.value}
			</p>
		</form>
	);
}
