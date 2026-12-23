import "virtual:styleframe.css";
import ITable from "../styled/ITable.uf.tsx";
import type { TableColumn } from "../types.ts";
import { DOLLARS } from "./people";

const columns: Array<TableColumn> = [
	{ key: "part", label: "Part" },
	{ key: "note", label: "Note" },
	{ key: "stock", label: "In stock", align: "end" },
	{ key: "price", label: "Price", align: "end" },
];
const parts = [
	{ id: "wheel", part: "Figure wheel", note: "Brass", stock: 1024, price: 4.5 },
	{
		id: "column",
		part: "Carry column",
		note: "Made to order, so it leaves the workshop two weeks later",
		stock: 8,
		price: 1180,
	},
	{ id: "handle", part: "Crank handle", note: "Oak and iron", stock: 96, price: 32.25 },
	{ id: "plate", part: "Printing plate", note: "Copper", stock: 311, price: 210 },
];

/**
 * Numbers people compare line up at the end of their column, with figures of equal width. A long note
 * wraps, and `striped` tints every other row.
 *
 * @category Components/Data Display/Table
 */
export default function TableNumbers() {
	return (
		<ITable id="parts" caption="Parts" columns={columns} rows={parts} striped={true}>
			{{
				cell: ({ row, column, value }) => (
					<>
						{column.key === "stock"
							? row.stock.toLocaleString("en-US")
							: column.key === "price"
								? row.price.toLocaleString("en-US", DOLLARS)
								: value}
					</>
				),
			}}
		</ITable>
	);
}
