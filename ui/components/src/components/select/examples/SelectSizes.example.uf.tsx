import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

/**
 * The five sizes, from `xs` to `xl`, each as tall as the Input and the Button of the same size, with
 * France picked.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectSizes() {
	const xs = ref("fr");
	const sm = ref("fr");
	const md = ref("fr");
	const lg = ref("fr");
	const xl = ref("fr");

	return (
		<div class="_display:flex _flex-direction:column _gap:sm _width:full _max-width:[20rem] _margin-inline:[auto] _padding-bottom:[15rem]">
			<ISelect
				id="size-xs"
				name="size-xs"
				ariaLabel="Country, size xs"
				size="xs"
				options={countries}
				v-model:value={xs.value}
			/>
			<ISelect
				id="size-sm"
				name="size-sm"
				ariaLabel="Country, size sm"
				size="sm"
				options={countries}
				v-model:value={sm.value}
			/>
			<ISelect
				id="size-md"
				name="size-md"
				ariaLabel="Country, size md"
				size="md"
				options={countries}
				v-model:value={md.value}
			/>
			<ISelect
				id="size-lg"
				name="size-lg"
				ariaLabel="Country, size lg"
				size="lg"
				options={countries}
				v-model:value={lg.value}
			/>
			<ISelect
				id="size-xl"
				name="size-xl"
				ariaLabel="Country, size xl"
				size="xl"
				options={countries}
				v-model:value={xl.value}
			/>
		</div>
	);
}
