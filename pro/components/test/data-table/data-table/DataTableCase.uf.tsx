// A Data Table with 50 orders and nothing bound, its look or its base, with a button in each row and a
// bulk action that writes down the ids it was given.

import { ref } from "@uxfront/unframework";

import IDataTableBase from "../../../src/components/data-table/headless/IDataTableBase.uf.tsx";
import IDataTable from "../../../src/components/data-table/styled/IDataTable.uf.tsx";
import { COLUMNS, ORDERS } from "../orders";

export default function DataTableCase({
	base = false,
	selectable = false,
}: {
	base?: boolean;
	selectable?: boolean;
}) {
	const archived = ref("");
	function archive(ids: Array<string>) {
		archived.value = ids.join(" ");
	}

	return (
		<div>
			{base ? (
				<IDataTableBase
					id="orders"
					caption="Orders"
					columns={COLUMNS}
					rows={ORDERS}
					selectable={selectable}
				>
					{{
						cell: ({ row, column, value }) => (
							<>
								{column.key === "actions" ? (
									<button type="button">Open {row.customer}</button>
								) : (
									value
								)}
							</>
						),
						bulk: (scope) => (
							<button type="button" onClick={() => archive(scope.selected)}>
								Archive
							</button>
						),
					}}
				</IDataTableBase>
			) : (
				<IDataTable
					id="orders"
					caption="Orders"
					columns={COLUMNS}
					rows={ORDERS}
					selectable={selectable}
				>
					{{
						cell: ({ row, column, value }) => (
							<>
								{column.key === "actions" ? (
									<button type="button">Open {row.customer}</button>
								) : (
									value
								)}
							</>
						),
						bulk: (scope) => (
							<button type="button" onClick={() => archive(scope.selected)}>
								Archive
							</button>
						),
					}}
				</IDataTable>
			)}
			<output>{archived.value}</output>
		</div>
	);
}
