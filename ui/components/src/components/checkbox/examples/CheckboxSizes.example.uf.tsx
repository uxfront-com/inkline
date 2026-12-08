import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckbox from "../styled/ICheckbox.uf.tsx";

/**
 * A checkbox at each of the five sizes, from `xs` to `xl`, with the default `md` checked. Each box
 * binds its own value, so every one toggles on its own.
 *
 * @category Components/Forms/Checkbox
 */
export default function CheckboxSizes() {
	const xs = ref(false);
	const sm = ref(false);
	const md = ref(true);
	const lg = ref(false);
	const xl = ref(false);
	return (
		<div class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:xs">
			<ICheckbox size="xs" label="Email me updates (xs)" v-model:checked={xs.value} />
			<ICheckbox size="sm" label="Email me updates (sm)" v-model:checked={sm.value} />
			<ICheckbox size="md" label="Email me updates (md)" v-model:checked={md.value} />
			<ICheckbox size="lg" label="Email me updates (lg)" v-model:checked={lg.value} />
			<ICheckbox size="xl" label="Email me updates (xl)" v-model:checked={xl.value} />
		</div>
	);
}
