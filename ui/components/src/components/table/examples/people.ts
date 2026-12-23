import type { TableColumn, TableSort } from "../types.ts";

/** Someone on the team in the Table's examples. */
export interface Person {
	id: string;
	name: string;
	role: string;
	/** The day they joined, as `2026-03-02`. */
	joined: string;
	/** That day as people read it. */
	day: string;
	/** What they've spent this month, in dollars. */
	amount: number;
	/** That amount as people read it. */
	spent: string;
}

export const PEOPLE: Array<Person> = [
	{
		id: "ada",
		name: "Ada Lovelace",
		role: "Owner",
		joined: "2024-11-04",
		day: "Nov 4, 2024",
		amount: 1200,
		spent: "$1,200.00",
	},
	{
		id: "grace",
		name: "Grace Hopper",
		role: "Admin",
		joined: "2026-02-16",
		day: "Feb 16, 2026",
		amount: 80.5,
		spent: "$80.50",
	},
	{
		id: "alan",
		name: "Alan Turing",
		role: "Member",
		joined: "2025-06-23",
		day: "Jun 23, 2025",
		amount: 950,
		spent: "$950.00",
	},
	{
		id: "mary",
		name: "Mary Jackson",
		role: "Member",
		joined: "2026-09-01",
		day: "Sep 1, 2026",
		amount: 412.25,
		spent: "$412.25",
	},
	{
		id: "edsger",
		name: "Edsger Dijkstra",
		role: "Member",
		joined: "2025-01-13",
		day: "Jan 13, 2025",
		amount: 64,
		spent: "$64.00",
	},
	{
		id: "katherine",
		name: "Katherine Johnson",
		role: "Admin",
		joined: "2024-12-09",
		day: "Dec 9, 2024",
		amount: 2310.75,
		spent: "$2,310.75",
	},
];

/** The two columns most of the examples need. */
export const COLUMNS: Array<TableColumn> = [
	{ key: "name", label: "Name" },
	{ key: "role", label: "Role" },
];

const names = new Intl.Collator("en");

/** The people in the order `sort` asks for, in a new list, as your app would sort them. */
export function inOrder(people: Array<Person>, sort: TableSort | undefined): Array<Person> {
	if (!sort) {
		return people;
	}
	const step = sort.direction === "ascending" ? 1 : -1;
	return [...people].sort((one, other) => {
		if (sort.key === "amount") {
			return (one.amount - other.amount) * step;
		}
		// A day like 2026-03-02 sorts as text.
		return sort.key === "joined"
			? names.compare(one.joined, other.joined) * step
			: names.compare(one.name, other.name) * step;
	});
}
