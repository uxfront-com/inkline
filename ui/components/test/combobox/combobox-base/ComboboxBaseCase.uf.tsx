// A harness parent for the headless Combobox, with no recipe:
//
// - `default`: a Country Combobox, named by `ariaLabel`, with nothing picked, bound.
// - `multiple`: Countries, with France and Germany picked, bound.
// - `slots`: a multiple Labels Combobox with every slot filled: the leading icon, the arrow, the
//   options, the tags, the group labels, the separator and each option's icon. Bug is picked.
//
// It emits `valueChange` with the value as JSON as it changes.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import IComboboxBase from "../../../src/components/combobox/headless/IComboboxBase.uf.tsx";
import type { SelectItem } from "../../../src/components/select/types.ts";

export default function ComboboxBaseCase({
	scenario = "default",
}: {
	scenario?: "default" | "multiple" | "slots";
}) {
	const emit = defineEmits<{ valueChange: [value: string] }>();
	const countries: Array<SelectItem> = [
		{ value: "fr", label: "France" },
		{ value: "de", label: "Germany" },
		{ value: "es", label: "Spain" },
	];
	const labels: Array<SelectItem> = [
		{
			label: "Kind",
			options: [
				{ value: "bug", label: "Bug" },
				{ value: "feature", label: "Feature" },
			],
		},
		{ separator: true },
		{ value: "docs", label: "Docs" },
	];
	const one = ref("");
	const many = ref<Array<string>>(scenario === "slots" ? ["bug"] : ["fr", "de"]);
	watch(
		() => one.value,
		(next) => emit("valueChange", JSON.stringify(next)),
	);
	watch(
		() => many.value,
		(next) => emit("valueChange", JSON.stringify(next)),
	);

	return (
		<div style="padding: 24px 24px 240px">
			{scenario === "default" ? (
				<IComboboxBase
					id="country"
					name="country"
					ariaLabel="Country"
					placeholder="Search countries"
					options={countries}
					v-model:value={one.value}
				/>
			) : null}
			{scenario === "multiple" ? (
				<IComboboxBase
					id="countries"
					name="countries"
					ariaLabel="Countries"
					options={countries}
					multiple={true}
					v-model:value={many.value}
				/>
			) : null}
			{scenario === "slots" ? (
				<IComboboxBase
					id="labels"
					name="labels"
					ariaLabel="Labels"
					options={labels}
					multiple={true}
					v-model:value={many.value}
				>
					{{
						leading: () => <i class="leading-icon">#</i>,
						arrow: () => <i class="arrow-icon">v</i>,
						option: (scope) => (
							<span class="option-text">
								{scope.option.label}
								{scope.selected ? " (picked)" : ""}
							</span>
						),
						tag: (scope) => <span class="tag-text">{scope.option.label.toUpperCase()}</span>,
						groupLabel: (scope) => <span class="group-text">{scope.label} labels</span>,
						separator: () => <hr class="rule" />,
						icon: (scope) => <i class="option-icon">{scope.option.value.slice(0, 1)}</i>,
					}}
				</IComboboxBase>
			) : null}
		</div>
	);
}
