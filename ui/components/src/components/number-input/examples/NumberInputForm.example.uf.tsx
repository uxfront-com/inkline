import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import INumberInput from "../styled/INumberInput.uf.tsx";

/**
 * A required number in a Field, with what its form sends, which is `1234` for 1,234. Send stops at an empty
 * field or a wrong number and says why, and Reset puts the first number back.
 *
 * @requires interactivity
 * @category Components/Forms/Number Input
 */
export default function NumberInputForm() {
	const quantity = ref<number | null>(null);
	const sent = ref("");

	return (
		<form
			class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _font-size:sm"
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				const data = new FormData(event.currentTarget as HTMLFormElement);
				sent.value = `quantity=${data.get("quantity") as string}`;
			}}
			onReset={() => {
				sent.value = "";
			}}
		>
			<IField
				id="quantity"
				label="Quantity"
				hint="From 1 to 5,000. Boxes of 12 ship faster."
				required={true}
			>
				{{
					default: (control) => (
						<INumberInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="quantity"
							min={1}
							max={5000}
							v-model:value={quantity.value}
						/>
					),
				}}
			</IField>
			<div class="_display:flex _gap:xs">
				<IButton type="submit" color="primary" label="Send" />
				<IButton type="reset" variant="outline" label="Reset" />
			</div>
			<p class="_margin:0" role="status">
				{sent.value}
			</p>
		</form>
	);
}
