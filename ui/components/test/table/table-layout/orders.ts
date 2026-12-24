/** Twelve orders, one with a word longer than a cell. */
export const ORDERS = [
	"Ada Lovelace",
	"Grace Hopper",
	"Alan Turing",
	"Mary Jackson",
	"Edsger Dijkstra",
	"Katherine Johnson",
	"Barbara Liskov",
	"Donald Knuth",
	"Radia Perlman",
	"Tony Hoare",
	"Frances Allen",
	"John Backus",
].map((name, index) => ({
	id: `order-${index}`,
	name,
	address: "12 St. James's Square, Westminster, London, SW1Y 4JH, United Kingdom",
	reference: index === 0 ? "ORDER".repeat(20) : `ORDER-${index}`,
	status: index % 2 ? "Packed" : "Waiting for the warehouse",
	carrier: "Royal Mail",
	total: String(111 * (index + 1)),
	placed: "12 March 2026",
}));
