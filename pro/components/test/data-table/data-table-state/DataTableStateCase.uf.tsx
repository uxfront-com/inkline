// A Data Table whose search, sort, page and selection the page holds, in its own words, with the
// page's own buttons to change them and the rows. `Load` starts loading, `Arrive` brings 53 orders
// while it loads, and `End` ends it. `Fail` ends in a failure. `Search` sets the search alone, and
// `Restore` a search and a page of it at once, as from an address. `None` takes every order away. `Remove` drops the selected
// orders and keeps the selection, as a page that forgets to clear it does. `Move` drops them and
// puts focus on `Load`, and `Drop` drops them from outside the table.

import { ref } from "@uxfront/unframework";

import IDataTableBase from "../../../src/components/data-table/headless/IDataTableBase.uf.tsx";
import IDataTable from "../../../src/components/data-table/styled/IDataTable.uf.tsx";
import type { DataTableSort } from "../../../src/components/data-table/types.ts";
import { COLUMNS, MORE_ORDERS, ORDERS } from "../orders";
import type { Order } from "../orders.ts";

export default function DataTableStateCase({ base = false }: { base?: boolean }) {
	const query = ref("");
	const sort = ref<DataTableSort | undefined>({ key: "customer", direction: "descending" });
	const page = ref(2);
	const selected = ref<Array<string>>(["o3"]);
	const rows = ref<Array<Order>>(ORDERS);
	const loading = ref(false);
	const error = ref("");
	function remove(ids: Array<string>) {
		rows.value = rows.value.filter((row) => !ids.includes(row.id));
	}
	function move(ids: Array<string>) {
		remove(ids);
		document.querySelector<HTMLElement>("[data-elsewhere]")?.focus();
	}

	return (
		<div>
			<button
				type="button"
				data-elsewhere
				onClick={() => {
					error.value = "";
					loading.value = true;
				}}
			>
				Load
			</button>
			<button type="button" onClick={() => remove(selected.value)}>
				Drop
			</button>
			<button
				type="button"
				onClick={() => {
					rows.value = MORE_ORDERS;
				}}
			>
				Arrive
			</button>
			<button
				type="button"
				onClick={() => {
					loading.value = false;
				}}
			>
				End
			</button>
			<button
				type="button"
				onClick={() => {
					loading.value = false;
					error.value = "Offline";
				}}
			>
				Fail
			</button>
			<button
				type="button"
				onClick={() => {
					query.value = "ada";
				}}
			>
				Search
			</button>
			<button
				type="button"
				onClick={() => {
					query.value = "";
					page.value = 3;
				}}
			>
				Restore
			</button>
			<button
				type="button"
				onClick={() => {
					rows.value = [];
				}}
			>
				None
			</button>
			<output>
				{`${query.value}|${sort.value?.key} ${sort.value?.direction}|${page.value}|${selected.value.join(" ")}`}
			</output>
			{base ? (
				<IDataTableBase
					id="orders"
					caption="Bestellungen"
					columns={COLUMNS}
					rows={rows.value}
					pageSize={5}
					selectable={true}
					loading={loading.value}
					error={error.value || undefined}
					searchLabel="{caption} suchen"
					selectedLabel="{count} ausgewählt"
					loadedLabel="{count} Zeilen"
					loadingLabel="Lädt"
					noMatchLabel="Keine Treffer"
					clearSearchLabel="Suche leeren"
					v-model:query={query.value}
					v-model:sort={sort.value}
					v-model:page={page.value}
					v-model:selected={selected.value}
				>
					{{
						bulk: (scope) => (
							<>
								<button type="button" onClick={() => remove(scope.selected)}>
									Remove
								</button>
								<button type="button" onClick={() => move(scope.selected)}>
									Move
								</button>
							</>
						),
						errorContent: ({ message }) => <strong>{message}</strong>,
						empty: () => <em>Nichts</em>,
						header: ({ column }) => <i>{column.label}</i>,
					}}
				</IDataTableBase>
			) : (
				<IDataTable
					id="orders"
					caption="Bestellungen"
					columns={COLUMNS}
					rows={rows.value}
					pageSize={5}
					selectable={true}
					loading={loading.value}
					error={error.value || undefined}
					searchLabel="{caption} suchen"
					selectedLabel="{count} ausgewählt"
					loadedLabel="{count} Zeilen"
					loadingLabel="Lädt"
					noMatchLabel="Keine Treffer"
					clearSearchLabel="Suche leeren"
					v-model:query={query.value}
					v-model:sort={sort.value}
					v-model:page={page.value}
					v-model:selected={selected.value}
				>
					{{
						bulk: (scope) => (
							<>
								<button type="button" onClick={() => remove(scope.selected)}>
									Remove
								</button>
								<button type="button" onClick={() => move(scope.selected)}>
									Move
								</button>
							</>
						),
						errorContent: ({ message }) => <strong>{message}</strong>,
						empty: () => <em>Nichts</em>,
						header: ({ column }) => <i>{column.label}</i>,
					}}
				</IDataTable>
			)}
		</div>
	);
}
