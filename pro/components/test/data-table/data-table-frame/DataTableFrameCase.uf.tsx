// The frame with a look of the page's own in it: a search, and the names `viewOf()` leaves.

import { computed, ref } from "@uxfront/unframework";

import { viewOf } from "../../../src/components/data-table/headless/data";
import IDataTableRootBase from "../../../src/components/data-table/headless/IDataTableRootBase.uf.tsx";
import { COLUMNS, ORDERS } from "../orders";

export default function DataTableFrameCase() {
	const query = ref("");
	const view = computed(() =>
		viewOf({
			columns: COLUMNS,
			rows: ORDERS,
			query: query.value,
			sort: undefined,
			page: 1,
			pageSize: 5,
			locale: "en-US",
		}),
	);

	return (
		<IDataTableRootBase query={query.value} view={view.value}>
			<input type="search" aria-label="Search orders" v-model={query.value} />
			<ul>
				{view.value.rows.map((row) => (
					<li key={row.id}>{row.customer}</li>
				))}
			</ul>
		</IDataTableRootBase>
	);
}
