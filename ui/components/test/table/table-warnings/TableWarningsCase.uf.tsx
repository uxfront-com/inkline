// Tables with a mistake in each, which warn in development: `caption` and `label` are
// empty. `fine` has no mistake, and `late` makes one after it's there.

import { ref } from "@uxfront/unframework";

import ITable from "../../../src/components/table/styled/ITable.uf.tsx";

const COLUMNS = [
	{ key: "name", label: "Name" },
	{ key: "role", label: "Role" },
];
const NO_LABEL = [
	{ key: "name", label: "Name" },
	{ key: "role", label: "" },
];
const ROWS = [
	{ id: "ada", name: "Ada", role: "Owner" },
	{ id: "alan", name: "Alan", role: "Member" },
];

export default function TableWarningsCase({
	scenario = "fine",
}: {
	scenario?: "fine" | "caption" | "label" | "late";
}) {
	const caption = ref("Team");

	return (
		<div>
			<ITable
				id="team"
				caption={scenario === "caption" ? " " : caption.value}
				columns={scenario === "label" ? NO_LABEL : COLUMNS}
				rows={ROWS}
			/>
			<button
				type="button"
				onClick={() => {
					caption.value = "";
				}}
			>
				Clear the caption
			</button>
		</div>
	);
}
