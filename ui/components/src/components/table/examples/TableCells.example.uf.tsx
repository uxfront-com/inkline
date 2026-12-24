import "virtual:styleframe.css";
import IBadge from "../../badge/styled/IBadge.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITable from "../styled/ITable.uf.tsx";
import type { TableColumn } from "../types.ts";

interface Invoice {
	id: string;
	number: string;
	status: string;
	color: "success" | "neutral" | "error";
}

const columns: Array<TableColumn> = [
	{ key: "number", label: "Invoice" },
	{ key: "status", label: "Status" },
	{ key: "file", label: "File" },
];
const invoices: Array<Invoice> = [
	{ id: "1042", number: "INV-1042", status: "Paid", color: "success" },
	{ id: "1043", number: "INV-1043", status: "Due", color: "neutral" },
	{ id: "1044", number: "INV-1044", status: "Overdue", color: "error" },
];

/**
 * A Badge in one column and a Button in another, through the `cell` slot. Any other cell shows its
 * value.
 *
 * @category Components/Data Display/Table
 */
export default function TableCells() {
	return (
		<ITable id="invoices" caption="Invoices" columns={columns} rows={invoices}>
			{{
				cell: ({ row, column, value }) => (
					<>
						{column.key === "status" ? (
							<IBadge variant="soft" color={row.color} label={row.status} />
						) : column.key === "file" ? (
							<IButton size="xs" variant="outline" label={`Download ${row.number}`} />
						) : (
							value
						)}
					</>
				),
			}}
		</ITable>
	);
}
