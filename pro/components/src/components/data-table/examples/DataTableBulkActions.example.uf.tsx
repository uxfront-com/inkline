import { computed, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../../../../../ui/components/src/components/button/styled/IButton.uf.tsx";
import IDataTable from "../styled/IDataTable.uf.tsx";
import { COLUMNS, ORDERS } from "./orders";

/**
 * Orders people select for the actions in `bulk`. The rows they select stay selected on other pages
 * and in other searches. The bar takes the title's place, so the rows stay where they are.
 *
 * @category Components/Data Display/Data Table
 * @requires interactivity
 */
export default function DataTableBulkActions() {
	const archived = ref<Array<string>>([]);
	const selected = ref<Array<string>>(["order-1", "order-2"]);
	const rows = computed(() => ORDERS.filter((order) => !archived.value.includes(order.id)));
	function archive(ids: Array<string>) {
		archived.value = [...archived.value, ...ids];
		selected.value = [];
	}

	return (
		<IDataTable
			id="orders-bulk"
			caption="Orders"
			columns={COLUMNS}
			rows={rows.value}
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
