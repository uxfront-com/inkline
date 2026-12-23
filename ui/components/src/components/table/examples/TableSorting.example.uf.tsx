import { computed, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITable from "../styled/ITable.uf.tsx";
import type { TableColumn, TableSort } from "../types.ts";
import { DOLLARS, inOrder, PEOPLE } from "./people";

const columns: Array<TableColumn> = [
	{ key: "name", label: "Name", sortable: true },
	{ key: "joined", label: "Joined", sortable: true },
	{ key: "amount", label: "Spent", align: "end", sortable: true },
];

/**
 * Names, dates and amounts to sort by. A press on a header changes `sort`, the page orders the rows,
 * and the table shows them as they come.
 *
 * @category Components/Data Display/Table
 */
export default function TableSorting() {
	const sort = ref<TableSort | undefined>({ key: "name", direction: "ascending" });
	const rows = computed(() => inOrder(PEOPLE, sort.value));

	return (
		<ITable
			id="spending"
			caption="Spending"
			columns={columns}
			rows={rows.value}
			v-model:sort={sort.value}
		>
			{{
				cell: ({ row, column, value }) => (
					<>
						{column.key === "joined" ? (
							<time datetime={row.joined}>{row.day}</time>
						) : column.key === "amount" ? (
							row.amount.toLocaleString("en-US", DOLLARS)
						) : (
							value
						)}
					</>
				),
			}}
		</ITable>
	);
}
