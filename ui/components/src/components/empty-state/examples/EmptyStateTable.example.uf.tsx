import { computed, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import ITable from "../../table/styled/ITable.uf.tsx";
import IEmptyState from "../styled/IEmptyState.uf.tsx";

const COLUMNS = [
	{ key: "name", label: "Name" },
	{ key: "role", label: "Role" },
];
const TEAM = [
	{ id: "ada", name: "Ada Lovelace", role: "Owner" },
	{ id: "grace", name: "Grace Hopper", role: "Admin" },
	{ id: "alan", name: "Alan Turing", role: "Member" },
];

/**
 * A Table filtered down to no rows from the start, with an empty state in its `empty` slot. The Table
 * says `emptyLabel` as the last row goes, so the empty state has the same words and no `announce`. As
 * "Clear filter" goes, the Table takes focus and says how many people are back.
 *
 * @category Components/Feedback/Empty State
 */
export default function EmptyStateTable() {
	const filter = ref("Margaret");
	const people = computed(() => {
		const wanted = filter.value.trim().toLowerCase();
		return TEAM.filter((person) => person.name.toLowerCase().includes(wanted));
	});
	const count = computed(() =>
		people.value.length === 1 ? "1 person" : `${people.value.length} people`,
	);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[100%] _max-width:[36rem] _margin-inline:[auto]">
			<IField id="empty-state-table-filter" label="Filter by name">
				{{
					default: (control) => (
						<IInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							autocomplete="off"
							v-model:value={filter.value}
						/>
					),
				}}
			</IField>
			{/* Only for people who see it, since the Table says it out loud. */}
			<p class="_margin:0 _font-size:sm">{count.value}</p>
			<ITable
				id="empty-state-team"
				caption="Team"
				columns={COLUMNS}
				rows={people.value}
				emptyLabel="No one matches"
				loadedLabel={count.value}
			>
				{{
					empty: () => (
						<IEmptyState size="sm" heading="No one matches">
							{{
								default: () => "Try another name.",
								actions: () => (
									<IButton
										size="sm"
										variant="outline"
										label="Clear filter"
										onClick={() => {
											filter.value = "";
										}}
									/>
								),
							}}
						</IEmptyState>
					),
				}}
			</ITable>
		</div>
	);
}
