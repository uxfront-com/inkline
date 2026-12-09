import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckboxGroup from "../styled/ICheckboxGroup.uf.tsx";

/**
 * A group at each of the five sizes, from `xs` to `xl`, each with "Product news" checked. Each group
 * binds its own value, so every one toggles on its own.
 *
 * @title Sizes
 * @category Components/Forms/Checkbox Group
 */
export default function CheckboxGroupSizes() {
	const emails = [
		{ value: "news", label: "Product news" },
		{ value: "tips", label: "Tips and guides" },
	];
	const xs = ref(["news"]);
	const sm = ref(["news"]);
	const md = ref(["news"]);
	const lg = ref(["news"]);
	const xl = ref(["news"]);
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _gap:lg">
			<ICheckboxGroup
				size="xs"
				name="sizes-xs"
				legend="Which emails would you like? (xs)"
				options={emails}
				v-model:value={xs.value}
			/>
			<ICheckboxGroup
				size="sm"
				name="sizes-sm"
				legend="Which emails would you like? (sm)"
				options={emails}
				v-model:value={sm.value}
			/>
			<ICheckboxGroup
				size="md"
				name="sizes-md"
				legend="Which emails would you like? (md)"
				options={emails}
				v-model:value={md.value}
			/>
			<ICheckboxGroup
				size="lg"
				name="sizes-lg"
				legend="Which emails would you like? (lg)"
				options={emails}
				v-model:value={lg.value}
			/>
			<ICheckboxGroup
				size="xl"
				name="sizes-xl"
				legend="Which emails would you like? (xl)"
				options={emails}
				v-model:value={xl.value}
			/>
		</div>
	);
}
