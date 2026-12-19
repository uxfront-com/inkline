// A harness parent for the headless Select, with no recipe:
//
// - `default`: a Country Select, named by `ariaLabel`, with nothing picked, bound.
// - `multiple`: Countries, with France and Germany picked, bound.
// - `slots`: a multiple Labels Select with every slot filled: the leading icon, the value, the arrow,
//   the options, the tags, the group labels, the separator and each option's icon. Bug is picked.
//
// It emits `valueChange` with the value as JSON as it changes.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import ISelectBase from "../../../src/components/select/headless/ISelectBase.uf.tsx";
import type { SelectItem } from "../../../src/components/select/types.ts";

export default function SelectBaseCase({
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
				<ISelectBase
					id="country"
					name="country"
					ariaLabel="Country"
					placeholder="Pick a country"
					options={countries}
					v-model:value={one.value}
				/>
			) : null}
			{scenario === "multiple" ? (
				<ISelectBase
					id="countries"
					name="countries"
					ariaLabel="Countries"
					options={countries}
					multiple={true}
					v-model:value={many.value}
				/>
			) : null}
			{scenario === "slots" ? (
				<ISelectBase
					id="labels"
					name="labels"
					ariaLabel="Labels"
					options={labels}
					multiple={true}
					v-model:value={many.value}
				>
					{{
						leading: () => <i class="leading-icon">#</i>,
						selected: (scope) => <b class="picked">{scope.selected.length} picked</b>,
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
				</ISelectBase>
			) : null}
		</div>
	);
}
