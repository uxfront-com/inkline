import { ref, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import ISlider from "../styled/ISlider.uf.tsx";
import { amountOf } from "./format";

/**
 * A Slider for a rough budget, and an Input for an exact one. The Slider moves as people drag it,
 * and a typed amount counts once they leave the Input.
 *
 * @category Components/Forms/Slider
 */
export default function SliderExact() {
	const budget = ref(400);
	const typed = ref("400");
	watch(
		() => budget.value,
		(amount) => {
			typed.value = String(amount);
		},
	);
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _width:full _max-width:[24rem] _font-size:sm">
			<label for="exact-budget" class="_font-weight:medium">
				Budget, up to $1,000
			</label>
			<div class="_display:flex _align-items:center _gap:sm">
				<ISlider
					ariaLabel="Budget"
					max={1000}
					valueText={`$${String(budget.value)}`}
					v-model:value={budget.value}
				/>
				<div
					class="_flex-shrink:[0] _width:[7rem]"
					onChange={() => {
						budget.value = amountOf(typed.value, budget.value);
						typed.value = String(budget.value);
					}}
				>
					<IInput
						id="exact-budget"
						inputmode="numeric"
						autocomplete="off"
						v-model:value={typed.value}
					>
						{{ leading: () => "$" }}
					</IInput>
				</div>
			</div>
		</div>
	);
}
