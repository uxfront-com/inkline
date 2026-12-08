import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckbox from "../styled/ICheckbox.uf.tsx";

/**
 * A checkbox bound to state, which the text below it follows, beside one that keeps its own and
 * leaves it to its form.
 *
 * @category Components/Forms/Checkbox
 */
export default function CheckboxControlled() {
	const updates = ref(true);
	return (
		<div class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:sm _max-width:[24rem]">
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<ICheckbox label="Email me updates" v-model:checked={updates.value} />
				<p class="_margin:0 _padding-inline-start:[1.5rem] _font-size:sm _color:text-weak">
					You'll {updates.value ? "get" : "miss"} our updates
				</p>
			</div>
			<ICheckbox name="remember" label="Remember me" />
		</div>
	);
}
