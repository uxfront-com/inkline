import { portrait } from "../../avatar/examples/photos";
import type { AvatarGroupPerson } from "../types.ts";

// On Astro, which runs no client code, an Avatar's initials stay under its photo, so an example with
// photos has `@requires interactivity`, as the Avatar's do. It still renders there.

/** The team in the Avatar Group's examples, the same as on its Open Components pages. Two of them have no photo, so their initials show. */
export const team: Array<AvatarGroupPerson> = [
	{ value: "ada", name: "Ada Lovelace", initials: "AL", src: portrait(277) },
	{ value: "grace", name: "Grace Hopper", initials: "GH", src: portrait(150) },
	{ value: "alan", name: "Alan Turing", initials: "AT" },
	{ value: "katherine", name: "Katherine Johnson", initials: "KJ", src: portrait(25) },
	{ value: "edsger", name: "Edsger Dijkstra", initials: "ED", src: portrait(230) },
	{ value: "margaret", name: "Margaret Hamilton", initials: "MH", src: portrait(80) },
	{ value: "linus", name: "Linus Torvalds", initials: "LT" },
	{ value: "mary", name: "Mary Jackson", initials: "MJ", src: portrait(330) },
];

/** The same people, each with a page of their own. */
export const linked = team.map((person) => ({ ...person, href: `#${person.value}` }));

/** The same people with no photos, so the group's color shows. */
export const initialed = team.map(({ value, name, initials }) => ({ value, name, initials }));
