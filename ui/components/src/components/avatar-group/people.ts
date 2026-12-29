// Who shows in an Avatar Group, how many people don't, and what its count says. It reads nothing but
// its arguments, so the markup is the same on the server, in the browser and on Astro.

import type { AvatarGroupPerson } from "./types.ts";

export interface AvatarGroupView {
	/** The people whose faces show, in order. */
	shown: Array<AvatarGroupPerson>;
	/** The people the group has names for and doesn't show. */
	hidden: Array<AvatarGroupPerson>;
	/** How many people the app knows are there and hasn't loaded, so the group has no names for them. */
	rest: number;
	/** How many people the count stands for: everyone who doesn't show. */
	count: number;
}

/** Splits a group's people into faces and a count that add up to everyone. */
export function avatarGroupView(
	people: Array<AvatarGroupPerson>,
	max: number,
	total: number | undefined,
): AvatarGroupView {
	// At least one face, since a count alone says nothing about who's here. `Infinity` shows everyone.
	const limit = Number.isFinite(max) ? Math.max(1, Math.floor(max)) : people.length;
	const hidden = people.slice(limit);
	const rest = Math.max(0, (total ?? 0) - people.length);
	return { shown: people.slice(0, limit), hidden, rest, count: hidden.length + rest };
}

/** `template` with the number in place of `{count}`. */
export function fillCount(template: string, count: number): string {
	return template.replaceAll("{count}", String(count));
}

/** The count's name, like "+3 more people", which starts with what it shows. */
export function countLabel(count: number, personLabel: string, peopleLabel: string): string {
	return fillCount(count === 1 ? personLabel : peopleLabel, count);
}
