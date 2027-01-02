import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";
import { h } from "vue";
import { parse } from "yaml";

import { layout } from "../app/components/content/components-hub/card.ts";
import { CATEGORIES } from "../app/data/categories.ts";

const root = fileURLToPath(new URL("../content/docs/03.components/", import.meta.url));
const drawings = fileURLToPath(new URL("../../../ui/shared/drawings/", import.meta.url));

interface Card {
	title: string;
	href: string;
	sentence: string;
	links: Array<[label: string, href: string]>;
}

const LINK = /\[([^\]]+)\]\(([^)]+)\)/;

/** A component with a docs page, from its folder, and the card it should have. */
const components = readdirSync(root, { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map(({ name: folder }) => {
		const name = folder.replace(/^\d+\./, "");
		const [, frontmatter = ""] = readFileSync(`${root}${folder}/index.md`, "utf8").split(/^---$/m);
		const { navigation } = parse(frontmatter) as { navigation: { category: string } };
		const { title } = parse(readFileSync(`${root}${folder}/.navigation.yml`, "utf8")) as {
			title: string;
		};
		const links = readdirSync(`${root}${folder}`)
			.filter((file) => /^\d+\..+\.md$/.test(file))
			.sort()
			.map((file): [string, string] => {
				const page = file.replaceAll(/^\d+\.|\.md$/g, "");
				return [page[0]!.toUpperCase() + page.slice(1), `/docs/components/${name}/${page}`];
			});
		return { name, title, category: navigation.category, links };
	});

/** The Overview's sections, each with its cards. */
const sections = readFileSync(`${root}index.md`, "utf8")
	.split(/^## /m)
	.slice(1)
	.map((section) => ({
		title: section.split("\n", 1)[0]!,
		cards: [...section.matchAll(/^:::components-hub-card\n([\s\S]*?)\n:::$/gm)].map(
			([, body]): Card => {
				const [name = "", sentence = "", list = ""] = body!.split("\n\n");
				const [, title = "", href = ""] = LINK.exec(name) ?? [];
				const links = list.split("\n").map((line): [string, string] => {
					const [, label = "", to = ""] = LINK.exec(line) ?? [];
					return [label, to];
				});
				return { title, href, sentence, links };
			},
		),
	}));

describe("the components' Overview", () => {
	it("has a section for each category, in the sidebar's order", () => {
		expect(sections.map(({ title }) => title)).toEqual(CATEGORIES);
	});

	it.each(components)("has one card for the $title, under $category", (component) => {
		const href = `/docs/components/${component.name}`;
		const found = sections.flatMap(({ title, cards }) =>
			cards.filter((card) => card.href === href).map((card) => ({ section: title, card })),
		);

		expect(found, `the ${component.title}'s card in 03.components/index.md`).toEqual([
			{
				section: component.category,
				card: {
					title: component.title,
					href,
					sentence: expect.stringMatching(/^The .+\.$/),
					links: component.links,
				},
			},
		]);
	});

	it.each(components)("has a drawing for the $title", ({ name, title }) => {
		expect(
			existsSync(`${drawings}${name}.svg`),
			`the ${title}'s drawing, ui/shared/drawings/${name}.svg`,
		).toBe(true);
	});

	it("lists the cards by name, and none without a docs page", () => {
		const titles = components.map(({ title }) => title);
		for (const { title, cards } of sections) {
			const names = cards.map((card) => card.title);
			expect(names, title).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
			expect(titles, title).toEqual(expect.arrayContaining(names));
		}
	});
});

describe("layout", () => {
	const link = (label: string, href: string) => h("a", { href }, label);

	it("reads a card's name, drawing, sentence and pages from its markdown", () => {
		const card = layout([
			h("p", [link("Button", "/docs/vue/components/button")]),
			h("p", "What it's for."),
			h("ul", [h("li", [link("Styled", "/docs/vue/components/button/styled")])]),
		]);

		expect(card).toMatchObject({
			name: { label: "Button", href: "/docs/vue/components/button" },
			drawing: "button",
			pages: [{ label: "Styled", href: "/docs/vue/components/button/styled" }],
		});
	});

	it("fails on a card that doesn't start with a link", () => {
		expect(() => layout([h("p", "Button")])).toThrow("starts with a paragraph that links");
	});
});
