// The styled Data Table with 50 orders, rows people can select and one bulk action. The action
// takes the slot's props: on Solid, a slot with props filled by a function that takes none isn't one.

import IDataTable from "../../../src/components/data-table/styled/IDataTable.uf.tsx";
import { COLUMNS, ORDERS } from "../orders";

export default function DataTableLookCase() {
	return (
		<IDataTable id="orders" caption="Orders" columns={COLUMNS} rows={ORDERS} selectable={true}>
			{{
				bulk: (scope) => <button type="button">Archive {scope.selected.length}</button>,
			}}
		</IDataTable>
	);
}
