import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { labels } from "./options";

/** The path of each label's icon, by its value. */
const paths: Record<string, string> = {
	bug: "M12 20v-9M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4zM9 7.13V6a3 3 0 1 1 6 0v1.13M6 13H2M22 13h-4M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M3 5c0 2.1 1.6 3.8 3.5 4M17.2 17c2.1.1 3.8 1.9 3.8 4",
	feature:
		"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
	docs: "M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
	question:
		"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01",
};

/**
 * An icon for each label, through the `icon` slot: in the panel, beside the picked value and in each
 * tag. Each one is hidden from assistive technologies, so the label alone names its option.
 *
 * @category Components/Forms/Select
 */
export default function SelectIcons() {
	const one = ref("bug");
	const several = ref<Array<string>>(["bug", "docs"]);

	return (
		<div class="_display:grid _gap:md _width:full _max-width:[20rem] _margin-inline:[auto] _padding-bottom:[15rem]">
			<IField id="icons-type" label="Type">
				{{
					default: (control) => (
						<ISelect
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="icons-type"
							options={labels}
							v-model:value={one.value}
						>
							{{
								icon: (scope) => (
									<svg
										viewBox="0 0 24 24"
										width="1em"
										height="1em"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
									>
										<path d={paths[scope.option.value]} />
									</svg>
								),
							}}
						</ISelect>
					),
				}}
			</IField>
			<IField id="icons-labels" label="Labels">
				{{
					default: (control) => (
						<ISelect
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="icons-labels"
							multiple={true}
							options={labels}
							v-model:value={several.value}
						>
							{{
								icon: (scope) => (
									<svg
										viewBox="0 0 24 24"
										width="1em"
										height="1em"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
									>
										<path d={paths[scope.option.value]} />
									</svg>
								),
							}}
						</ISelect>
					),
				}}
			</IField>
		</div>
	);
}
