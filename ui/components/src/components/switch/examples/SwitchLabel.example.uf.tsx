import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISwitch from "../styled/ISwitch.uf.tsx";

/**
 * A switch named by a `<label for>` beside it, and described by its hint through `ariaDescribedby`.
 *
 * @category Components/Forms/Switch
 */
export default function SwitchLabel() {
	const on = ref(false);
	return (
		<div style="display: flex; align-items: flex-start; justify-content: space-between; gap: var(--spacing--md); max-width: 24rem">
			<div style="display: flex; flex-direction: column; gap: var(--spacing--2xs)">
				<label
					for="label-replies"
					style="font-size: var(--font-size--sm); font-weight: var(--font-weight--medium)"
				>
					Email me about replies
				</label>
				<p
					id="label-replies-hint"
					style="margin: 0; font-size: var(--font-size--sm); color: var(--color--text-weak)"
				>
					At most one email a day
				</p>
			</div>
			<ISwitch id="label-replies" ariaDescribedby="label-replies-hint" v-model:checked={on.value} />
		</div>
	);
}
