import type { ContentNavigationItem } from "@nuxt/content";

import { CATEGORIES } from "../data/categories.ts";

// The section whose folders are listed by category, then by name, under its own page.
const COMPONENTS = "/docs/components";

/**
 * The docs' navigation with the components' Overview first, then the components under a
 * heading for each category, and by name in each. The sidebar (DocsAsideLeftBody.vue), the header's menu
 * (AppHeaderBody.vue) and the links to the previous and next pages
 * (UContentSurround.vue) all read it, so they list the pages the same way. The other
 * sections, and a component's own pages, keep Nuxt Content's order, which their
 * numbers set. It returns a new tree, since the one it's given is Docus's.
 */
export function sortNavigation(
	navigation: Array<ContentNavigationItem>,
): Array<ContentNavigationItem> {
	return navigation.map((item) => {
		if (!item.children) {
			return item;
		}
		const children =
			item.path === COMPONENTS ? groupByCategory(item.children) : sortNavigation(item.children);
		return { ...item, children };
	});
}

const overviewFirst = (a: ContentNavigationItem, b: ContentNavigationItem) =>
	Number(b.path === COMPONENTS) - Number(a.path === COMPONENTS);

// The section's own page, its Overview, comes first whatever its title. A component
// without a known category comes next, above the headings, so it never disappears.
function groupByCategory(components: Array<ContentNavigationItem>): Array<ContentNavigationItem> {
	const byName = [...components].sort(
		(a, b) => overviewFirst(a, b) || a.title.localeCompare(b.title, "en"),
	);
	const groups = CATEGORIES.map((title) => ({
		title,
		// A category is a heading and never a page, so it has no URL: its path only tells it
		// apart from the Overview, which has the section's, and from the other categories.
		path: `${COMPONENTS}#${title}`,
		page: false as const,
		children: byName.filter(({ category }) => category === title),
	}));
	return [
		...byName.filter(({ category }) => !CATEGORIES.some((title) => title === category)),
		...groups.filter(({ children }) => children.length),
	];
}

/**
 * The pages before and after `path` in `navigation`, or `null` where there's none,
 * found the way Nuxt Content's queryCollectionItemSurroundings() finds them in its
 * own order: every page in the order the navigation lists them, where a folder
 * with a page of its own, like the Button's Overview, is that page.
 */
export function findSurround(
	navigation: Array<ContentNavigationItem>,
	path: string,
): [ContentNavigationItem | null, ContentNavigationItem | null] {
	const pages = flatten(navigation);
	const index = pages.findIndex((page) => page.path === path);
	if (index === -1) {
		return [null, null];
	}
	return [pages[index - 1] ?? null, pages[index + 1] ?? null];
}

// As Nuxt Content's flattedData(), which its package doesn't export.
function flatten(navigation: Array<ContentNavigationItem>): Array<ContentNavigationItem> {
	return navigation.flatMap((item) => {
		const children = item.children ? flatten(item.children) : [];
		if (item.page === false || children.some((child) => child.path === item.path)) {
			return children;
		}
		return [{ ...item, children: undefined }, ...children];
	});
}
