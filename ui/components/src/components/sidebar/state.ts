// What a Sidebar shows, worked out from its props alone, so the server and the browser agree. The rows
// come from `items` only: a row keeps its element, and focus, whatever opens or becomes current.
import type { SidebarGroup, SidebarItem, SidebarLink } from "./types.ts";

/** A link in a group. */
export interface SidebarChild {
	key: string;
	link: SidebarLink;
}
export interface SidebarRow {
	/** The item's id. When two items share one, which is a mistake, the later one's is made unique. */
	key: string;
	/** The item itself, for the icon's slot. */
	item: SidebarLink | SidebarGroup;
	label: string;
	/** What its Tooltip on the rail says: its label, and what its badge means. */
	name: string;
	/** The item again when it's a link, and nothing when it's a group. */
	link?: SidebarLink;
	children: Array<SidebarChild>;
}
export interface SidebarBlock {
	key: string;
	heading?: string;
	rows: Array<SidebarRow>;
}

/** Items in a row with no heading share a list, and each section has its own. */
export function blocksOf(items: Array<SidebarItem>): Array<SidebarBlock> {
	const used = new Set<string>();
	// Svelte stops drawing a list with a key in it twice, where the others only warn.
	function keyOf(id: string): string {
		const key = used.has(id) ? `${id}-again-${used.size}` : id;
		used.add(key);
		return key;
	}
	function rowOf(item: SidebarLink | SidebarGroup): SidebarRow {
		const { label } = item;
		const key = keyOf(item.id);
		if ("children" in item) {
			const children = item.children.map((link) => ({ key: keyOf(link.id), link }));
			return { key, item, label, name: label, children };
		}
		const name = item.badge ? `${label}, ${item.badgeLabel ?? item.badge}` : label;
		return { key, item, label, name, link: item, children: [] };
	}

	const blocks: Array<SidebarBlock> = [];
	for (const item of items) {
		if ("heading" in item) {
			blocks.push({
				key: `section-${blocks.length}`,
				heading: item.heading,
				rows: item.items.map(rowOf),
			});
			continue;
		}
		const last = blocks.at(-1);
		if (last && last.heading === undefined) last.rows.push(rowOf(item));
		else blocks.push({ key: `section-${blocks.length}`, rows: [rowOf(item)] });
	}
	return blocks;
}

/** The key of the link to the page people are on. When two go there, it's the first. */
export function currentOf(blocks: Array<SidebarBlock>, current: string): string | undefined {
	if (!current) return undefined;
	for (const row of blocks.flatMap((block) => block.rows)) {
		if (row.link?.href === current) return row.key;
		const inside = row.children.find((child) => child.link.href === current);
		if (inside) return inside.key;
	}
	return undefined;
}

/** The group that holds a link. */
export const holderOf = (
	blocks: Array<SidebarBlock>,
	link: string | undefined,
): string | undefined =>
	blocks
		.flatMap((block) => block.rows)
		.find((row) => row.children.some((child) => child.key === link))?.key;

/** The open groups: the ones people opened, and the current page's, unless they closed it. */
export function openOf(
	holder: string | undefined,
	expanded: Array<string>,
	closed: Array<string>,
): Array<string> {
	return holder && !closed.includes(holder) ? [...expanded, holder] : expanded;
}
