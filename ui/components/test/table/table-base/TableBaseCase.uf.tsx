// The headless Table, with a parent that sorts its rows: `default` is sortable and selectable, with
// its own native checkboxes, `empty` has no rows and `custom` fills the `check` slot too.

import { computed, ref } from "@uxfront/unframework";

import ITableBase from "../../../src/components/table/headless/ITableBase.uf.tsx";
import type { TableColumn, TableSort } from "../../../src/components/table/types.ts";

const COLUMNS: Array<TableColumn> = [
	{ key: "name", label: "Name", sortable: true },
	{ key: "role", label: "Role" },
];
const PEOPLE = [
	{ id: "grace", name: "Grace Hopper", role: "Admin" },
	{ id: "ada", name: "Ada Lovelace", role: "Owner" },
];
const REVERSED = [
	{ id: "ada", name: "Ada Lovelace", role: "Owner" },
	{ id: "grace", name: "Grace Hopper", role: "Admin" },
];

export default function TableBaseCase({
	scenario = "default",
}: {
	scenario?: "default" | "empty" | "custom";
}) {
	const sort = ref<TableSort | undefined>(undefined);
	const selected = ref<Array<string>>(["ada", "elsewhere"]);
	const rows = computed(() => (sort.value?.direction === "ascending" ? REVERSED : PEOPLE));

	return (
		<div>
			{scenario === "custom" ? (
				<ITableBase
					id="team"
					caption="Team"
					columns={COLUMNS}
					rows={rows.value}
					selectable={true}
					v-model:selected={selected.value}
				>
					{{
						header: ({ column }) => <b>{column.label}</b>,
						cell: ({ row, column, value }) => (
							<>{column.key === "role" ? <i>{row.role}</i> : value}</>
						),
						check: ({ id, label, checked, indeterminate }) => (
							<b>
								{id || "all"}: {label}, {checked ? "on" : indeterminate ? "some" : "off"}
							</b>
						),
					}}
				</ITableBase>
			) : (
				<ITableBase
					id="team"
					caption="Team"
					columns={COLUMNS}
					rows={scenario === "empty" ? [] : rows.value}
					selectable={true}
					v-model:sort={sort.value}
					v-model:selected={selected.value}
				/>
			)}
			<output>{selected.value.join(" ")}</output>
		</div>
	);
}
