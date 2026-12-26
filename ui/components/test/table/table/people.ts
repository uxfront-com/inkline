import type { TableSort } from "../../../src/components/table/types.ts";

interface Person {
	id: string;
	name: string;
	role: string;
	amount: number;
}

export const PEOPLE: Array<Person> = [
	{ id: "ada", name: "Ada Lovelace", role: "Owner", amount: 1200 },
	{ id: "grace", name: "Grace Hopper", role: "Admin", amount: 80 },
	{ id: "alan", name: "Alan Turing", role: "Member", amount: 950 },
];

/** The team in the order `sort` asks for, in a new list, as an app would sort it. */
export function inOrder(sort: TableSort | undefined): Array<Person> {
	if (!sort) {
		return PEOPLE;
	}
	const step = sort.direction === "ascending" ? 1 : -1;
	return [...PEOPLE].sort((one, other) =>
		sort.key === "amount"
			? (one.amount - other.amount) * step
			: (one.name < other.name ? -1 : 1) * step,
	);
}
