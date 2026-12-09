import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IInput from "../styled/IInput.uf.tsx";

/**
 * A search with a leading icon, named by its `ariaLabel`, and a price with `$` leading and `USD`
 * trailing, which its label repeats, since assistive technologies skip both.
 *
 * @category Components/Forms/Input
 */
export default function InputSlots() {
	const price = ref("1,250.00");
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _max-width:[28rem]">
			<IInput type="search" ariaLabel="Search">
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
							aria-hidden="true"
						>
							<circle cx="11" cy="11" r="8" />
							<path d="m21 21-4.3-4.3" />
						</svg>
					),
				}}
			</IInput>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="slots-price" class="_font-size:sm _font-weight:medium">
					Price, in US dollars
				</label>
				<IInput id="slots-price" inputmode="decimal" v-model:value={price.value}>
					{{
						leading: () => <>$</>,
						trailing: () => <>USD</>,
					}}
				</IInput>
			</div>
		</div>
	);
}
