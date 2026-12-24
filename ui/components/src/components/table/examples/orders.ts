import type { TableColumn } from "../types.ts";

const CITIES = ["London", "Bucharest", "Nairobi", "Lima", "Osaka"];
const CARRIERS = ["Road", "Rail", "Sea"];

export const ORDER_COLUMNS: Array<TableColumn> = [
	{ key: "order", label: "Order" },
	{ key: "city", label: "City" },
	{ key: "carrier", label: "Carrier" },
	{ key: "status", label: "Status" },
	{ key: "weight", label: "Weight in kilograms", align: "end" },
];

/** Forty orders, more than fit a screen. */
export const ORDERS = Array.from({ length: 40 }, (_, index) => ({
	id: `order-${index + 1}`,
	order: `Order ${index + 1}`,
	city: CITIES[index % CITIES.length] ?? "",
	carrier: CARRIERS[index % CARRIERS.length] ?? "",
	status: index % 4 ? "Delivered" : "On its way",
	weight: ((index * 37) % 90) + 10,
}));

const MONTHS = ["January", "February", "March", "April", "May", "June"];
const VISITS = [
	{ id: "design", team: "Design", months: [412, 380, 455, 501, 498, 530] },
	{ id: "docs", team: "Documentation", months: [1210, 1190, 1342, 1405, 1388, 1502] },
	{ id: "support", team: "Support", months: [96, 120, 88, 104, 131, 99] },
];

export const VISIT_COLUMNS: Array<TableColumn> = [
	{ key: "team", label: "Team" },
	...MONTHS.map((month): TableColumn => ({ key: month, label: month, align: "end" })),
	{ key: "total", label: "Total", align: "end" },
];

/** Each team's visits, month by month, with their total. */
export const VISIT_ROWS = VISITS.map(({ id, team, months }) => ({
	id,
	team,
	...Object.fromEntries(MONTHS.map((month, index) => [month, months[index]])),
	total: months.reduce((sum, count) => sum + count, 0),
}));
