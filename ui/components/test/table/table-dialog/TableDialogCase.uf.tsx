// A sortable, selectable Table in an open Dialog.

import { computed, ref } from "@uxfront/unframework";

import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import ITable from "../../../src/components/table/styled/ITable.uf.tsx";
import type { TableColumn, TableSort } from "../../../src/components/table/types.ts";

const COLUMNS: Array<TableColumn> = [{ key: "name", label: "Name", sortable: true }];
const ROWS = [
	{ id: "ada", name: "Ada" },
	{ id: "alan", name: "Alan" },
];
const REVERSED = [
	{ id: "alan", name: "Alan" },
	{ id: "ada", name: "Ada" },
];

export default function TableDialogCase() {
	const open = ref(true);
	const sort = ref<TableSort | undefined>(undefined);
	const rows = computed(() => (sort.value?.direction === "descending" ? REVERSED : ROWS));

	return (
		<IDialog
			id="invite"
			title="Invite people"
			open={open.value}
			onClose={() => {
				open.value = false;
			}}
		>
			{{
				default: () => (
					<ITable
						id="people"
						caption="People"
						columns={COLUMNS}
						rows={rows.value}
						selectable={true}
						v-model:sort={sort.value}
					/>
				),
			}}
		</IDialog>
	);
}
