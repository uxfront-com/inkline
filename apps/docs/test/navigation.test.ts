import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type { ContentNavigationItem } from "@nuxt/content";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

import { CATEGORIES } from "../app/data/categories.ts";
import { findSurround, sortNavigation } from "../app/lib/navigation.ts";

const page = (path: string, title: string): ContentNavigationItem => ({ path, title, stem: path });
// A component as Nuxt Content's navigation lists it: a folder with its Overview's
// fields, and the Overview again as its first page.
const component = (name: string, title: string, category?: string): ContentNavigationItem => {
	const path = `/docs/components/${name}`;
	return {
		...page(path, title),
		category,
		children: [
			{ ...page(path, "Overview"), category },
			page(`${path}/styled`, "Styled"),
			page(`${path}/headless`, "Headless"),
		],
	};
};
const section = (
	path: string,
	title: string,
	...children: Array<ContentNavigationItem>
): ContentNavigationItem => ({ ...page(path, title), page: false, children });

// In the order of the folders' numbers, which is neither the categories' nor the names'.
const shipped = [
	component("tooltip", "Tooltip", "Overlays"),
	component("checkbox-group", "Checkbox Group", "Forms"),
	component("toolbar", "Toolbar", "Actions"),
	component("checkbox", "Checkbox", "Forms"),
	component("button", "Button", "Actions"),
];
const docs = (...components: Array<ContentNavigationItem>) => [
	section(
		"/docs",
		"Docs",
		section(
			"/docs/getting-started",
			"Getting started",
			page("/docs/getting-started/updating", "Updating"),
			page("/docs/getting-started/theming", "Theming"),
		),
		section("/docs/components", "Components", ...components),
		section("/docs/recipes", "Recipes", page("/docs/recipes/chip", "Chip")),
	),
];

/** Each section's entries, as titles, with a list for an entry that has its own. */
type Titles = Array<string | [string, Titles]>;
const titles = (items: Array<ContentNavigationItem>): Titles =>
	items.map(({ title, children }) => (children ? [title, titles(children)] : title));
const componentsIn = (navigation: Array<ContentNavigationItem>) =>
	navigation[0]!.children!.find(({ path }) => path === "/docs/components")!.children!;
const pages = ["Overview", "Styled", "Headless"];

describe("sortNavigation", () => {
	it("lists the components by category, then by name, and leaves out a category with none", () => {
		expect(titles(componentsIn(sortNavigation(docs(...shipped))))).toEqual([
			[
				"Actions",
				[
					["Button", pages],
					["Toolbar", pages],
				],
			],
			[
				"Forms",
				[
					["Checkbox", pages],
					["Checkbox Group", pages],
				],
			],
			["Overlays", [["Tooltip", pages]]],
		]);
	});

	it("lists the categories in their order, each as a heading with no page", () => {
		const all = CATEGORIES.map((category) => component(category, category, category)).reverse();
		const groups = componentsIn(sortNavigation(docs(...all)));

		expect(groups.map(({ title }) => title)).toEqual([
			"Layout",
			"Actions",
			"Forms",
			"Data display",
			"Feedback",
			"Navigation",
			"Overlays",
		]);
		expect(groups.every((group) => group.page === false)).toBe(true);
	});

	it("finds the components whether or not the docs' own level is there, as Docus strips it", () => {
		const [root] = docs(...shipped);

		expect(sortNavigation(root!.children!)).toEqual(sortNavigation([root!])[0]!.children);
	});

	it("shows a component with no category, or an unknown one, above the categories", () => {
		const navigation = sortNavigation(
			docs(...shipped, component("slider", "Slider", "Nope"), component("avatar", "Avatar")),
		);

		expect(componentsIn(navigation).map(({ title }) => title)).toEqual([
			"Avatar",
			"Slider",
			"Actions",
			"Forms",
			"Overlays",
		]);
	});

	it("lists the section's own page first, whatever its title, even before a component with no category", () => {
		const navigation = sortNavigation(
			docs(...shipped, component("avatar", "Avatar"), page("/docs/components", "Overview")),
		);

		expect(componentsIn(navigation).map(({ title }) => title)).toEqual([
			"Overview",
			"Avatar",
			"Actions",
			"Forms",
			"Overlays",
		]);
	});

	// The docs theme matches a section to its own page by path, so no category may have it.
	it("gives each category a path of its own", () => {
		const paths = componentsIn(sortNavigation(docs(...shipped))).map(({ path }) => path);

		expect(new Set(paths).size).toBe(paths.length);
		expect(paths).not.toContain("/docs/components");
	});

	it("keeps the other sections in the order Nuxt Content gives them", () => {
		const [root] = sortNavigation(docs(...shipped));

		expect(titles([root!.children![0]!, root!.children![2]!])).toEqual([
			["Getting started", ["Updating", "Theming"]],
			["Recipes", ["Chip"]],
		]);
	});

	it("keeps a component's other fields, like the Data Table's badge", () => {
		const table = { ...component("data-table", "Data Table", "Data display"), badge: "Pro" };

		expect(componentsIn(sortNavigation(docs(table)))[0]!.children).toEqual([table]);
	});

	it("leaves the navigation it's given as it was", () => {
		const navigation = docs(...shipped);
		sortNavigation(navigation);

		expect(navigation).toEqual(docs(...shipped));
	});
});

describe("findSurround", () => {
	const navigation = sortNavigation(docs(...shipped));
	const around = (path: string) => findSurround(navigation, path).map((item) => item?.path ?? null);

	it("goes through a component's pages, then on to the next one in its category", () => {
		expect(around("/docs/components/button/styled")).toEqual([
			"/docs/components/button",
			"/docs/components/button/headless",
		]);
		expect(around("/docs/components/button/headless")).toEqual([
			"/docs/components/button/styled",
			"/docs/components/toolbar",
		]);
	});

	it("crosses from one category to the next, and from one section to the next", () => {
		expect(around("/docs/components/checkbox")).toEqual([
			"/docs/components/toolbar/headless",
			"/docs/components/checkbox/styled",
		]);
		expect(around("/docs/getting-started/theming")).toEqual([
			"/docs/getting-started/updating",
			"/docs/components/button",
		]);
		expect(around("/docs/recipes/chip")).toEqual(["/docs/components/tooltip/headless", null]);
	});

	it("has nothing before the first page, and nothing around one that isn't listed", () => {
		expect(around("/docs/getting-started/updating")).toEqual([
			null,
			"/docs/getting-started/theming",
		]);
		expect(around("/docs/components/nope")).toEqual([null, null]);
		expect(findSurround([], "/docs/components/button")).toEqual([null, null]);
	});
});

describe("the links to the previous and next pages", () => {
	// Only a browser shows it: without this, the links wait for the content database on the first
	// page someone opens, and go away when it doesn't load.
	it("come from the page's own data when they hydrate", () => {
		const source = readFileSync(
			new URL("../app/components/UContentSurround.vue", import.meta.url),
			"utf8",
		);
		expect(source).toMatch(
			/^\t*getCachedData: \(key, nuxtApp\) => nuxtApp\.payload\.data\[key\] \?\?/m,
		);
	});
});

describe("the components' Overviews", () => {
	const root = fileURLToPath(new URL("../content/docs/03.components/", import.meta.url));
	const folders = readdirSync(root, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map(({ name }) => name);

	it("are there to check", () => {
		expect(folders.length).toBeGreaterThan(0);
	});

	it.each(folders)("name one of the categories in %s", (folder) => {
		const [, frontmatter = ""] = readFileSync(`${root}${folder}/index.md`, "utf8").split(/^---$/m);
		const { navigation } = parse(frontmatter) as { navigation?: { category?: string } };

		expect(CATEGORIES, `navigation.category in ${folder}/index.md`).toContain(navigation?.category);
	});
});
