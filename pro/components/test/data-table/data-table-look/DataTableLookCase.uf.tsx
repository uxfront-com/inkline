// The styled Data Table with `count` orders, 50 unless told, rows people can select and three bulk
// actions, which need more room than a frame of a tablet's width has beside the search. An action
// takes the slot's props: on Solid, a slot with props filled by a function that takes none isn't one.

import IButton from "../../../../../ui/components/src/components/button/styled/IButton.uf.tsx";
import IDataTable from "../../../src/components/data-table/styled/IDataTable.uf.tsx";
import { COLUMNS, orders } from "../orders";

export default function DataTableLookCase({
	count = 50,
	loading = false,
}: {
	count?: number;
	loading?: boolean;
}) {
	// Made once: a template that makes them anew each time it's read takes the selection with them.
	const rows = orders(1, count);

	return (
		<IDataTable
			id="orders"
			caption="Orders"
			columns={COLUMNS}
			rows={rows}
			selectable={true}
			loading={loading}
		>
			{{
				bulk: (scope) => (
					<>
						<IButton size="sm" variant="outline" label={`Archive ${scope.selected.length}`} />
						<IButton size="sm" variant="outline" label={`Export ${scope.selected.length}`} />
						<IButton size="sm" variant="outline" label={`Assign ${scope.selected.length}`} />
					</>
				),
			}}
		</IDataTable>
	);
}
