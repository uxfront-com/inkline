// One row that changes under four Tables: with plain text in its cells, an element, a component, and a
// component in the headless one.

import { ref } from "@uxfront/unframework";

import IBadge from "../../../src/components/badge/styled/IBadge.uf.tsx";
import ITableBase from "../../../src/components/table/headless/ITableBase.uf.tsx";
import ITable from "../../../src/components/table/styled/ITable.uf.tsx";

const COLUMNS = [
	{ key: "name", label: "Name" },
	{ key: "status", label: "Status" },
];
const BEFORE = [
	{ id: "ada", name: "Ada", status: "Invited" },
	{ id: "alan", name: "Alan", status: "Invited" },
];
const AFTER = [
	{ id: "ada", name: "Ada", status: "Active" },
	{ id: "alan", name: "Alan", status: "Invited" },
];

export default function TableEditCase() {
	const rows = ref(BEFORE);

	return (
		<div>
			<button
				type="button"
				onClick={() => {
					rows.value = AFTER;
				}}
			>
				Accept
			</button>
			<ITable id="text" caption="Text" columns={COLUMNS} rows={rows.value} />
			<ITable id="element" caption="Element" columns={COLUMNS} rows={rows.value}>
				{{
					cell: ({ row, column, value }) => (
						<>{column.key === "status" ? <i data-status={row.status}>{row.status}</i> : value}</>
					),
				}}
			</ITable>
			<ITable id="component" caption="Component" columns={COLUMNS} rows={rows.value}>
				{{
					cell: ({ row, column, value }) => (
						<>{column.key === "status" ? <IBadge label={row.status} /> : value}</>
					),
				}}
			</ITable>
			<ITableBase id="headless" caption="Headless" columns={COLUMNS} rows={rows.value}>
				{{
					cell: ({ row, column, value }) => (
						<>{column.key === "status" ? <IBadge label={row.status} /> : value}</>
					),
				}}
			</ITableBase>
		</div>
	);
}
