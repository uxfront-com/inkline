import type { DataTableColumn } from "../../src/components/data-table/types.ts";

export interface Order {
	id: string;
	customer: string;
	/** Missing for an order nobody has paid. */
	total?: number;
	note: string;
}

export const COLUMNS: Array<DataTableColumn> = [
	{ key: "customer", label: "Customer" },
	{ key: "total", label: "Total", align: "end" },
	{ key: "note", label: "Note", sortable: false, searchable: false },
	{ key: "actions", label: "Actions", hiddenLabel: true, sortable: false, searchable: false },
];

/** Orders `from` to `to`, where 3 of the first 50 are from Zoë, and every tenth isn't paid. */
export const orders = (from: number, to: number): Array<Order> =>
	Array.from({ length: to - from + 1 }, (_, index) => {
		const n = from + index;
		const customer = n % 20 === 7 || n === 31 ? "Zoë" : "Ada";
		return {
			id: `o${n}`,
			customer: `${customer} ${n}`,
			...(n % 10 !== 0 && { total: (n * 37) % 100 }),
			note: "private",
		};
	});

export const ORDERS = orders(1, 50);
export const MORE_ORDERS = orders(1, 53);
