import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckboxGroup from "../styled/ICheckboxGroup.uf.tsx";

/**
 * A group of emails, with "Product news" checked and every other prop left to its default.
 *
 * @title Playground
 * @category Components/Forms/Checkbox Group
 */
export default function CheckboxGroupPlayground() {
	const picked = ref(["news"]);
	return (
		<div class="_max-width:[24rem]">
			<ICheckboxGroup
				name="emails"
				legend="Which emails would you like?"
				options={[
					{ value: "news", label: "Product news" },
					{ value: "tips", label: "Tips and guides" },
					{ value: "events", label: "Events near you" },
				]}
				v-model:value={picked.value}
			/>
		</div>
	);
}
