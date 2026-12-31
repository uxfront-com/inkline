import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../../../../../ui/components/src/components/button/styled/IButton.uf.tsx";
import IDataTable from "../styled/IDataTable.uf.tsx";
import { COLUMNS, ORDERS, orders } from "./orders";

/** How long the orders take to load here, in milliseconds. */
const LOADING_TIME = 1500;

/**
 * A data table while its first rows load, while new ones do and the old ones stay, when they didn't
 * come, with none yet and a first step to take, and after a search that matches nothing. Press Try
 * again and the failed one loads its orders. Press Clear search and the last one shows its rows
 * again, with focus in the search.
 *
 * @category Components/Data Display/Data Table
 * @requires interactivity
 */
export default function DataTableStates() {
	const rows = ref(orders(0));
	const loading = ref(false);
	const error = ref("Couldn't load the orders. Check your connection.");
	const query = ref("Katherine");

	return (
		<div class="_display:flex _flex-direction:column _gap:xl _width:[100%]">
			<IDataTable
				id="orders-loading"
				caption="Loading"
				columns={COLUMNS}
				rows={[]}
				loading={true}
			/>
			<IDataTable
				id="orders-refreshing"
				caption="Refreshing"
				columns={COLUMNS}
				rows={orders(3)}
				loading={true}
			/>
			<IDataTable
				id="orders-failed"
				caption="Failed"
				columns={COLUMNS}
				rows={rows.value}
				loading={loading.value}
				error={error.value || undefined}
			>
				{{
					errorContent: ({ message }) => (
						<>
							{message}
							<IButton
								size="sm"
								variant="outline"
								label="Try again"
								onClick={() => {
									error.value = "";
									loading.value = true;
									setTimeout(() => {
										rows.value = orders(3);
										loading.value = false;
									}, LOADING_TIME);
								}}
							/>
						</>
					),
				}}
			</IDataTable>
			<IDataTable id="orders-empty" caption="Empty" columns={COLUMNS} rows={[]}>
				{{
					empty: () => (
						<>
							No orders yet
							<IButton size="sm" variant="outline" label="New order" />
						</>
					),
				}}
			</IDataTable>
			<IDataTable
				id="orders-no-match"
				caption="No match"
				columns={COLUMNS}
				rows={ORDERS}
				v-model:query={query.value}
			/>
		</div>
	);
}
