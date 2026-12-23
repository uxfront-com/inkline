// The styled Table, with a parent that sorts its rows. `scenario` picks what it shows:
//
// - `default`: a sortable, selectable team, with two sortable columns and one row selected, plus one
//   on another page.
// - `plain`: the team, with nothing to press.
// - `sorted`: the team by amount, highest first, in a table whose columns have no sort button.
// - `chosen`: every row selected.
// - `unbound`: sortable and selectable, with neither `sort` nor `selected` bound.
// - `empty`, `loading` and `error`: no rows, and why.
// - `reloading` and `failed`: the rows that were there, while new ones load and once that fails.
// - `custom`: a header, a cell and buttons of the page's own.
// - `messages`: the page's own words for an empty table and for a failure.
// - `gaps`: a row with fields it lacks, a number and a yes or no.
// - `named`: the team in German, with every text through props and a hidden header.
// - `attributes`: a class, a test id, a title and a listener.
// - `sizes`: a table in each size, and `options` the props that change its look.
// - `none`: no columns at all.
//
// It emits `sortchange` and `selectedchange` as the bound values change, and `rootEnd`.

import { computed, defineEmits, ref, watch } from "@uxfront/unframework";

import ITable from "../../../src/components/table/styled/ITable.uf.tsx";
import type { TableColumn, TableSort } from "../../../src/components/table/types.ts";
import { inOrder, PEOPLE } from "./people";

export interface TableCaseProps {
	scenario?:
		| "default"
		| "plain"
		| "sorted"
		| "chosen"
		| "unbound"
		| "empty"
		| "loading"
		| "error"
		| "reloading"
		| "failed"
		| "custom"
		| "messages"
		| "gaps"
		| "named"
		| "attributes"
		| "sizes"
		| "options"
		| "none";
}

const COLUMNS: Array<TableColumn> = [
	{ key: "name", label: "Name", sortable: true },
	{ key: "role", label: "Role" },
	{ key: "amount", label: "Amount", align: "end", sortable: true },
];
const PLAIN: Array<TableColumn> = [
	{ key: "name", label: "Name" },
	{ key: "role", label: "Role" },
	{ key: "amount", label: "Amount", align: "end" },
];
const GERMAN: Array<TableColumn> = [
	// "$&" in a replacement string means what was replaced.
	{ key: "name", label: "Name ($&)", sortable: true },
	{ key: "role", label: "Rolle" },
	{ key: "amount", label: "Betrag", align: "end", hiddenLabel: true, sortable: true },
];
const GAPS = [
	{ id: "mary", name: "Mary Jackson", role: undefined, amount: null },
	{ id: "zero", name: "Zero", role: false, amount: 0 },
];

export default function TableCase({ scenario = "default" }: TableCaseProps) {
	const emit = defineEmits<{
		sortchange: [key: string, direction: string];
		selectedchange: [ids: string];
		rootEnd: [];
	}>();
	const sort = ref<TableSort | undefined>(
		scenario === "sorted" ? { key: "amount", direction: "descending" } : undefined,
	);
	const selected = ref<Array<string>>(
		scenario === "chosen" ? ["ada", "grace", "alan"] : ["alan", "elsewhere"],
	);
	const rows = computed(() => inOrder(sort.value));
	watch(
		() => sort.value,
		(next) => emit("sortchange", next?.key ?? "", next?.direction ?? ""),
	);
	watch(
		() => selected.value,
		(next) => emit("selectedchange", next.join(" ")),
	);

	return (
		<div>
			{scenario === "default" || scenario === "chosen" ? (
				<ITable
					id="team"
					caption="Team"
					columns={COLUMNS}
					rows={rows.value}
					selectable={true}
					v-model:sort={sort.value}
					v-model:selected={selected.value}
				/>
			) : null}
			{scenario === "plain" ? (
				<ITable id="team" caption="Team" columns={PLAIN} rows={PEOPLE} />
			) : null}
			{scenario === "sorted" ? (
				<ITable
					id="team"
					caption="Team"
					columns={PLAIN}
					rows={rows.value}
					v-model:sort={sort.value}
				/>
			) : null}
			{scenario === "unbound" ? (
				<ITable id="team" caption="Team" columns={COLUMNS} rows={PEOPLE} selectable={true} />
			) : null}
			{scenario === "empty" ? (
				<ITable id="team" caption="Team" columns={COLUMNS} rows={[]} selectable={true} />
			) : null}
			{scenario === "loading" ? (
				<ITable
					id="team"
					caption="Team"
					columns={COLUMNS}
					rows={[]}
					selectable={true}
					loading={true}
					error="Couldn't load the team."
				/>
			) : null}
			{scenario === "error" ? (
				<ITable
					id="team"
					caption="Team"
					columns={COLUMNS}
					rows={[]}
					error="Couldn't load the team."
				/>
			) : null}
			{scenario === "reloading" ? (
				<ITable id="team" caption="Team" columns={COLUMNS} rows={PEOPLE} loading={true} />
			) : null}
			{scenario === "failed" ? (
				<ITable
					id="team"
					caption="Team"
					columns={COLUMNS}
					rows={PEOPLE}
					error="Couldn't load the team."
				/>
			) : null}
			{scenario === "custom" ? (
				<ITable id="team" caption="Team" columns={COLUMNS} rows={PEOPLE} selectable={true}>
					{{
						header: ({ column }) => <b>{`${column.label} of the team`}</b>,
						cell: ({ row, column, value }) => (
							<>
								{column.key === "role" ? (
									<button type="button">
										{`${row.role} of ${row.name}`}
									</button>
								) : (
									value
								)}
							</>
						),
					}}
				</ITable>
			) : null}
			{scenario === "messages" ? (
				<div>
					<ITable id="team" caption="Team" columns={PLAIN} rows={[]}>
						{{ empty: () => <b>No one's on the team yet</b> }}
					</ITable>
					<ITable
						id="late"
						caption="Late team"
						columns={PLAIN}
						rows={[]}
						error="Couldn't load the team."
					>
						{{
							errorContent: ({ message }) => (
								<>
									<b>{message}</b> <button type="button">Try again</button>
								</>
							),
						}}
					</ITable>
				</div>
			) : null}
			{scenario === "gaps" ? <ITable id="team" caption="Team" columns={PLAIN} rows={GAPS} /> : null}
			{scenario === "named" ? (
				<ITable
					id="team"
					caption="Mannschaft"
					columns={GERMAN}
					rows={PEOPLE}
					selectable={true}
					selectLabel="{label} auswählen"
					selectAllLabel="Alle Zeilen auswählen"
					ascendingLabel="Nach {label} sortiert, aufsteigend"
					descendingLabel="Nach {label} sortiert, absteigend"
					emptyLabel="Nichts da"
					loadingLabel="Lädt"
					loadedLabel="{count} Zeilen"
				/>
			) : null}
			{scenario === "attributes" ? (
				<ITable
					id="team"
					caption="Team"
					columns={PLAIN}
					rows={PEOPLE}
					class="roster"
					data-testid="roster"
					title="Everyone on the team"
					onAnimationend={() => emit("rootEnd")}
				/>
			) : null}
			{scenario === "sizes" ? (
				<div>
					<ITable id="team-sm" caption="Team, sm" size="sm" columns={PLAIN} rows={PEOPLE} />
					<ITable id="team-md" caption="Team, md" size="md" columns={PLAIN} rows={PEOPLE} />
					<ITable id="team-lg" caption="Team, lg" size="lg" columns={PLAIN} rows={PEOPLE} />
				</div>
			) : null}
			{scenario === "options" ? (
				<ITable
					id="team"
					caption="Team"
					columns={COLUMNS}
					rows={PEOPLE}
					color="dark"
					variant="outline"
					striped={true}
					stickyHeader={true}
					stickyColumn={true}
				/>
			) : null}
			{scenario === "none" ? <ITable id="team" caption="Team" columns={[]} rows={PEOPLE} /> : null}
			<button
				type="button"
				onClick={() => {
					selected.value = ["grace"];
				}}
			>
				Pick Grace
			</button>
			<button
				type="button"
				onClick={() => {
					sort.value = { key: "name", direction: "descending" };
				}}
			>
				Sort Z to A
			</button>
		</div>
	);
}
