// Tables that are wider than a phone, in a block, a flex row and a grid, and one that sticks:
//
// - `wide`: nine columns, one with a word longer than a cell and one of numbers.
// - `flex` and `grid`: the same, in a parent that grows with what's in it.
// - `sticky`: twelve rows with a sticky header, that wraps, and a sticky first column. Each row has a
//   checkbox and two buttons.

import ITable from "../../../src/components/table/styled/ITable.uf.tsx";
import type { TableColumn } from "../../../src/components/table/types.ts";
import { ORDERS } from "./orders";

const COLUMNS: Array<TableColumn> = [
	{ key: "name", label: "Customer", sortable: true },
	{ key: "first", label: "First action" },
	{ key: "address", label: "Delivery address" },
	{ key: "reference", label: "Reference" },
	{ key: "status", label: "Status" },
	{ key: "carrier", label: "Carrier" },
	{ key: "total", label: "Total for the order", align: "end", sortable: true },
	{ key: "placed", label: "Placed on" },
	{ key: "last", label: "Last action" },
];

export default function TableLayoutCase({
	scenario = "wide",
}: {
	scenario?: "wide" | "flex" | "grid" | "sticky";
}) {
	return (
		<div
			class="parent"
			style={{ display: scenario === "flex" ? "flex" : scenario === "grid" ? "grid" : "block" }}
		>
			<ITable
				id="orders"
				caption="Orders to send this week"
				columns={COLUMNS}
				rows={ORDERS}
				selectable={true}
				stickyHeader={scenario === "sticky"}
				stickyColumn={scenario === "sticky"}
			>
				{{
					cell: ({ row, column, value }) => (
						<>
							{column.key === "first" || column.key === "last" ? (
								<button type="button">
									{`${column.label} for ${row.name}`}
								</button>
							) : (
								value
							)}
						</>
					),
				}}
			</ITable>
		</div>
	);
}
