import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";
import { icons } from "./content";

const options = [
	{ value: "list", label: "قائمة" },
	{ value: "board", label: "لوحة" },
	{ value: "map", label: "خريطة" },
];

/**
 * Arabic, right to left. The items and their icons mirror with `dir`.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupLanguages() {
	const view = ref("list");
	return (
		<IToggleGroup
			label="طريقة العرض"
			lang="ar"
			dir="rtl"
			options={options}
			v-model:value={view.value}
		>
			{{
				leading: (scope) => (
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d={icons[scope.option.value]} />
					</svg>
				),
			}}
		</IToggleGroup>
	);
}
