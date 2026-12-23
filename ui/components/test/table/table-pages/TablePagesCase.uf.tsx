// Two pages of rows in a styled Table and in a headless one, each with its own selection bound.
// `Empty the page` takes the rows away, as a table that loads has none yet, and a second press brings
// them back.

import { computed, ref } from "@uxfront/unframework";

import ITableBase from "../../../src/components/table/headless/ITableBase.uf.tsx";
import ITable from "../../../src/components/table/styled/ITable.uf.tsx";

const COLUMNS = [{ key: "name", label: "Name" }];
const PAGES = [
	[
		{ id: "a", name: "A" },
		{ id: "b", name: "B" },
	],
	[
		{ id: "c", name: "C" },
		{ id: "d", name: "D" },
	],
];

export default function TablePagesCase() {
	const page = ref(0);
	const empty = ref(false);
	const styled = ref<Array<string>>([]);
	const headless = ref<Array<string>>([]);
	const rows = computed(() => (empty.value ? [] : (PAGES[page.value] ?? [])));

	return (
		<div>
			<button
				type="button"
				onClick={() => {
					page.value = 1 - page.value;
				}}
			>
				Turn the page
			</button>
			<button
				type="button"
				onClick={() => {
					empty.value = !empty.value;
				}}
			>
				Empty the page
			</button>
			<ITable
				id="styled"
				caption="Styled"
				columns={COLUMNS}
				rows={rows.value}
				selectable={true}
				v-model:selected={styled.value}
			/>
			<ITableBase
				id="headless"
				caption="Headless"
				columns={COLUMNS}
				rows={rows.value}
				selectable={true}
				v-model:selected={headless.value}
			/>
			<output id="in-styled">{styled.value.join(",")}</output>
			<output id="in-headless">{headless.value.join(",")}</output>
		</div>
	);
}
