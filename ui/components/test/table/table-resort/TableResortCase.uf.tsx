// A table whose page goes back to the first in a watcher after a sort, as an app's does, so it gets new
// rows twice in a row. `mixed` puts some of the first page's rows on each page, and `turned` swaps them.

import { computed, ref, watch } from "@uxfront/unframework";

import ITableBase from "../../../src/components/table/headless/ITableBase.uf.tsx";
import ITable from "../../../src/components/table/styled/ITable.uf.tsx";
import type { TableSort } from "../../../src/components/table/types.ts";

const COLUMNS = [
	{ key: "name", label: "Name" },
	{ key: "mixed", label: "Mixed", sortable: true },
	{ key: "turned", label: "Turned", sortable: true },
];
const ROWS = [
	{ id: "a", name: "A", mixed: 1, turned: 4 },
	{ id: "b", name: "B", mixed: 3, turned: 5 },
	{ id: "c", name: "C", mixed: 4, turned: 6 },
	{ id: "d", name: "D", mixed: 2, turned: 1 },
	{ id: "e", name: "E", mixed: 5, turned: 2 },
	{ id: "f", name: "F", mixed: 6, turned: 3 },
];

export default function TableResortCase({ base = false }: { base?: boolean }) {
	const page = ref(0);
	const sort = ref<TableSort | undefined>(undefined);
	const selected = ref<Array<string>>([]);
	const rows = computed(() => {
		const key = sort.value?.key;
		const ordered =
			key === "mixed"
				? [...ROWS].sort((one, other) => one.mixed - other.mixed)
				: key === "turned"
					? [...ROWS].sort((one, other) => one.turned - other.turned)
					: ROWS;
		return ordered.slice(page.value * 3, page.value * 3 + 3);
	});
	watch(
		() => sort.value,
		() => {
			page.value = 0;
		},
	);

	return (
		<div>
			<button
				type="button"
				onClick={() => {
					page.value = 1;
				}}
			>
				Next
			</button>
			{base ? (
				<ITableBase
					id="table"
					caption="Rows"
					columns={COLUMNS}
					rows={rows.value}
					selectable={true}
					v-model:sort={sort.value}
					v-model:selected={selected.value}
				/>
			) : (
				<ITable
					id="table"
					caption="Rows"
					columns={COLUMNS}
					rows={rows.value}
					selectable={true}
					v-model:sort={sort.value}
					v-model:selected={selected.value}
				/>
			)}
			<output>{selected.value.join(",")}</output>
		</div>
	);
}
