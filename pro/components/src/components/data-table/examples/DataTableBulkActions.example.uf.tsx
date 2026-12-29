import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../../../../../ui/components/src/components/button/styled/IButton.uf.tsx";
import IDataTable from "../styled/IDataTable.uf.tsx";
import type { DataTableColumn } from "../types.ts";

const COLUMNS: Array<DataTableColumn> = [
	{ key: "customer", label: "Customer" },
	{ key: "status", label: "Status" },
	{ key: "total", label: "Total", align: "end" },
];
const CUSTOMERS = ["Ada", "Grace", "Alan", "Zoë", "Linus", "Margaret"];
const ORDERS = Array.from({ length: 24 }, (_, index) => ({
	id: `order-${index + 1}`,
	customer: `${CUSTOMERS[index % CUSTOMERS.length]} ${index + 1}`,
	status: index % 3 === 0 ? "Paid" : "Open",
	total: ((index + 1) * 37) % 100,
}));

/**
 * Orders people search, sort, page through and select. The rows they select stay selected on other
 * pages and in other searches, and `bulk` holds what they can do with them.
 *
 * @category Components/Data Display/Data Table
 * @requires interactivity
 */
export default function DataTableBulkActions() {
	const archived = ref<Array<string>>([]);
	const selected = ref<Array<string>>(["order-1", "order-2"]);
	function archive(ids: Array<string>) {
		archived.value = [...archived.value, ...ids];
		selected.value = [];
	}

	return (
		<IDataTable
			id="orders"
			caption="Orders"
			columns={COLUMNS}
			rows={ORDERS.filter((order) => !archived.value.includes(order.id))}
			pageSize={5}
			selectable={true}
			v-model:selected={selected.value}
		>
			{{
				bulk: (scope) => (
					<IButton
						size="sm"
						variant="outline"
						label="Archive"
						onClick={() => archive(scope.selected)}
					/>
				),
			}}
		</IDataTable>
	);
}
