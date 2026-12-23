import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./TableSticky.css";
import ITable from "../styled/ITable.uf.tsx";
import { ORDER_COLUMNS, ORDERS } from "./orders";

/**
 * Forty orders in a table 20rem tall. The headers and the orders' names stay in view as the rest
 * scrolls. On a short screen the header lets go, so there's room for the rows.
 *
 * @category Components/Data Display/Table
 */
export default function TableSticky() {
	const selected = ref<Array<string>>([]);

	return (
		<ITable
			class="table-sticky-orders"
			id="orders"
			caption="Orders"
			columns={ORDER_COLUMNS}
			rows={ORDERS}
			selectable={true}
			stickyHeader={true}
			stickyColumn={true}
			v-model:selected={selected.value}
		/>
	);
}
