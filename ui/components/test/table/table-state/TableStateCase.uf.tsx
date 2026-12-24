// A sortable Table whose rows come, go and fail, with the page's own buttons to make them. The
// buttons a test presses with focus in the table are dispatched to, so they never take it.
//
// `Fail` and `Fail otherwise` end in a failure, with two sets of words. `Load` starts loading and
// `End` ends it, failed or not. `Filter` empties the table and `Clear` brings its rows back. `Drop
// Ada` takes one row away, `Lock Ada` takes only the button in it, and `Drop Ada, then search` moves
// focus to the search field first. `Search once Ada goes` moves it there after her row has gone. `Sort`, `Sort back` and `Sort, then load` set the sort from the
// page.

import { ref, useTemplateRef, watch } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import ITable from "../../../src/components/table/styled/ITable.uf.tsx";
import type { TableColumn, TableSort } from "../../../src/components/table/types.ts";

const COLUMNS: Array<TableColumn> = [
	{ key: "name", label: "Name", sortable: true },
	{ key: "actions", label: "Actions", hiddenLabel: true },
];
const PEOPLE = [
	{ id: "ada", name: "Ada", locked: false },
	{ id: "alan", name: "Alan", locked: false },
];
const WITHOUT_ADA = [{ id: "alan", name: "Alan", locked: false }];
const ADA_LOCKED = [
	{ id: "ada", name: "Ada", locked: true },
	{ id: "alan", name: "Alan", locked: false },
];

export default function TableStateCase() {
	const rows = ref(PEOPLE);
	const loading = ref(false);
	const error = ref("");
	const sort = ref<TableSort | undefined>(undefined);
	const search = useTemplateRef<HTMLInputElement>();
	const searches = ref(0);
	watch(
		() => searches.value,
		() => search.value?.focus(),
		{ flush: "post" },
	);

	return (
		<div>
			<button
				type="button"
				onClick={() => {
					rows.value = [];
				}}
			>
				Filter
			</button>
			<button
				type="button"
				onClick={() => {
					rows.value = PEOPLE;
				}}
			>
				Clear
			</button>
			<button
				type="button"
				onClick={() => {
					loading.value = false;
					error.value = "Couldn't load";
				}}
			>
				Fail
			</button>
			<button
				type="button"
				onClick={() => {
					loading.value = false;
					error.value = "You're offline";
				}}
			>
				Fail otherwise
			</button>
			<button
				type="button"
				onClick={() => {
					loading.value = true;
				}}
			>
				Load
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
					error.value = "";
				}}
			>
				Succeed
			</button>
			<button
				type="button"
				onClick={() => {
					rows.value = WITHOUT_ADA;
				}}
			>
				Drop Ada
			</button>
			<button
				type="button"
				onClick={() => {
					rows.value = ADA_LOCKED;
				}}
			>
				Lock Ada
			</button>
			<button
				type="button"
				onClick={() => {
					search.value?.focus();
					rows.value = WITHOUT_ADA;
				}}
			>
				Drop Ada, then search
			</button>
			<button
				type="button"
				onClick={() => {
					rows.value = WITHOUT_ADA;
					searches.value += 1;
				}}
			>
				Search once Ada goes
			</button>
			<button
				type="button"
				onClick={() => {
					sort.value = { key: "name", direction: "ascending" };
				}}
			>
				Sort
			</button>
			<button
				type="button"
				onClick={() => {
					sort.value = undefined;
				}}
			>
				Sort back
			</button>
			<button
				type="button"
				onClick={() => {
					sort.value = { key: "name", direction: "ascending" };
					loading.value = true;
				}}
			>
				Sort, then load
			</button>
			<input ref={search} type="search" aria-label="Search" />
			<ITable
				id="people"
				caption="People"
				columns={COLUMNS}
				rows={rows.value}
				loading={loading.value}
				error={error.value || undefined}
				v-model:sort={sort.value}
			>
				{{
					cell: ({ row, column, value }) => (
						<>
							{column.key === "actions" ? (
								<>{row.locked ? <span>Locked</span> : <IButton label={`Edit ${row.name}`} />}</>
							) : (
								value
							)}
						</>
					),
					errorContent: ({ message }) => (
						<>
							{message}{" "}
							<button
								type="button"
								onClick={() => {
									error.value = "";
									loading.value = true;
								}}
							>
								Try again
							</button>
						</>
					),
				}}
			</ITable>
		</div>
	);
}
