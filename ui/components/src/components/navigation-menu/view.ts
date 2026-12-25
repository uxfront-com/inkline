// What a navigation menu draws, worked out from its props alone, so it's the same on the server and on
// Astro. Where people are is apart from the rest, so that following a link changes two attributes and
// no framework draws the list again, which would lose the focus in it.
import type { NavigationMenuItem, NavigationMenuLink } from "./types.ts";

export interface LinkView {
	/** Its place in the navigation, like `0-1-2`, or `2` for one in the row. */
	place: string;
	link: NavigationMenuLink;
}

export interface GroupView {
	/** Its place in the navigation, like `0-1`, which its heading's id ends in. */
	place: string;
	/** Empty for links beside a group, which go in a group of their own with no heading. */
	label: string;
	links: Array<LinkView>;
}

export interface EntryView {
	/** Follows the entry when the ones before it come and go, so an open section stays with its panel. */
	key: string;
	/** Its place in the row, which its panel's id ends in. */
	place: string;
	label: string;
	/** Set on a link, and undefined on a section. */
	link: NavigationMenuLink | undefined;
	groups: Array<GroupView>;
}

export function navigationView(items: Array<NavigationMenuItem>): Array<EntryView> {
	const seen = new Map<string, number>();
	return items.map((item, index) => {
		const place = String(index);
		const { label } = item;
		const times = seen.get(label) ?? 0;
		seen.set(label, times + 1);
		const key = `${label}-${times}`;
		if (!item.items) {
			return { key, place, label, link: item, groups: [] };
		}
		const groups: Array<GroupView> = [];
		for (const child of item.items) {
			const at = `${place}-${groups.length}`;
			if (child.items) {
				const links = child.items.map((link, i) => ({ place: `${at}-${i}`, link }));
				groups.push({ place: at, label: child.label, links });
				continue;
			}
			const last = groups.at(-1);
			if (last && !last.label) {
				last.links.push({ place: `${last.place}-${last.links.length}`, link: child });
			} else {
				groups.push({ place: at, label: "", links: [{ place: `${at}-0`, link: child }] });
			}
		}
		return { key, place, label, link: undefined, groups };
	});
}

/**
 * The place of the link to the page people are on, or an empty string. Only the first one counts, since
 * a page that's there twice is still one place.
 */
export function currentPlace(entries: Array<EntryView>, current: string): string {
	if (!current) {
		return "";
	}
	for (const { place, link, groups } of entries) {
		if (link?.href === current) {
			return place;
		}
		const row = groups.flatMap((group) => group.links).find((one) => one.link.href === current);
		if (row) {
			return row.place;
		}
	}
	return "";
}

/** The names of the sections with nothing to show, for a warning in development. */
export function emptySections(entries: Array<EntryView>): Array<string> {
	return entries
		.filter((entry) => !entry.link && !entry.groups.some((group) => group.links.length > 0))
		.map((entry) => entry.label);
}
