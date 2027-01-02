import { computed, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../../../../../ui/components/src/components/button/styled/IButton.uf.tsx";
import IDataTable from "../styled/IDataTable.uf.tsx";
import { COLUMNS, ORDERS } from "./orders";

/**
 * A data table in a place as wide as a phone. The search goes under the title, the pages to the
 * middle, and the bar of bulk actions still takes the title's place. It follows the width of its own
 * place, so it does the same in a narrow column of a wide page.
 *
 * @category Components/Data Display/Data Table
 * @requires interactivity
 */
export default function DataTableNarrow() {
	const archived = ref<Array<string>>([]);
	const selected = ref<Array<string>>(["order-2"]);
	const rows = computed(() => ORDERS.filter((order) => !archived.value.includes(order.id)));
	function archive(ids: Array<string>) {
		archived.value = [...archived.value, ...ids];
		selected.value = [];
	}

	return (
		<div class="_width:[100%] _max-width:[24.375rem]">
			<IDataTable
				id="orders-narrow"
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
		</div>
	);
}
