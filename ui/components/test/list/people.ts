export interface Person {
	id: string;
	label: string;
	description?: string;
	meta?: string;
	href?: string;
	initials: string;
}

export const PEOPLE: Array<Person> = [
	{
		id: "ada",
		label: "Ada Lovelace",
		description: "Mathematician",
		meta: "Owner",
		href: "#ada",
		initials: "AL",
	},
	{
		id: "alan",
		label: "Alan Turing",
		description: "Logician",
		meta: "Member",
		href: "#alan",
		initials: "AT",
	},
	{
		id: "grace",
		label: "Grace Hopper",
		description: "Rear admiral",
		meta: "Member",
		href: "#grace",
		initials: "GH",
	},
];

/** Rows with only what every row has. */
export const SHOPPING = [
	{ id: "milk", label: "Milk" },
	{ id: "bread", label: "Bread" },
];

/** One word of 80 characters, with nowhere to break. */
const LONG_WORD =
	"Donaudampfschifffahrtselektrizitaetenhauptbetriebswerkbauunterbeamtengesellschaft".slice(0, 80);
export const LONG: Array<Person> = [
	{
		id: "long",
		label: LONG_WORD,
		description: LONG_WORD,
		meta: LONG_WORD,
		href: "#long",
		initials: "DE",
	},
];
