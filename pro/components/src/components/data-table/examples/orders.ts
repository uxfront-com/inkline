import type { DataTableColumn } from "../types.ts";

export interface Order {
	id: string;
	customer: string;
	status: string;
	total: number;
}

export const COLUMNS: Array<DataTableColumn> = [
	{ key: "customer", label: "Customer" },
	{ key: "status", label: "Status" },
	{ key: "total", label: "Total", align: "end" },
];

const CUSTOMERS = ["Ada", "Grace", "Alan", "Zoë", "Linus", "Margaret"];

/** The first `count` orders, each from one of six customers, and every third one paid. */
export const orders = (count: number): Array<Order> =>
	Array.from({ length: count }, (_, index) => ({
		id: `order-${index + 1}`,
		customer: `${CUSTOMERS[index % CUSTOMERS.length]} ${index + 1}`,
		status: index % 3 === 0 ? "Paid" : "Open",
		total: ((index + 1) * 37) % 100,
	}));

export const ORDERS = orders(24);
