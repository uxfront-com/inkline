import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { CATEGORIES } from "../app/data/categories.ts";
import { LANDING_FRAMEWORKS } from "../app/data/frameworks.ts";
import { MOVED_PAGES } from "../app/data/moved-pages.ts";
import { closesFence, opensFence, readBlock } from "../server/lib/raw.ts";

/**
 * Checks the static site `nuxt generate` wrote to `.output/public`.
 *
 * Requires a prior `generate`. Excluded from the default `vitest run` (see
 * `vite.config.ts`); runs via `test:build` in the Build Website CI job, against
 * the artifact that job just produced.
 */
const output = fileURLToPath(new URL("../.output/public", import.meta.url));

const content = fileURLToPath(new URL("../content/docs", import.meta.url));

const SITE_URL = "https://inkline.io";

// docsTheme.frameworks in app/app.config.ts, in order. Every docs page is built
// under each, at /docs/<framework>/<page>.
const FRAMEWORKS = ["react", "vue", "svelte", "solid", "angular", "qwik", "astro"];
const LABELS: Record<string, string> = {
	react: "React",
	vue: "Vue",
	svelte: "Svelte",
	solid: "Solid",
	angular: "Angular",
	qwik: "Qwik",
	astro: "Astro",
};

// Docus prerenders `route.html` rather than `route/index.html`
// (`autoSubfolderIndex: false`), so every docs URL that resolves is one file.
const files = [
	"index.html",
	"docs.html",
	"docs/react/getting-started.html",
	"docs/react/getting-started/installation.html",
	"docs/react/getting-started/first-component.html",
	"docs/react/getting-started/theming.html",
	"docs/react/getting-started/framework-support.html",
	"docs/react/getting-started/updating.html",
	"docs/react/components/button.html",
	"docs/react/components/button/styled.html",
	"docs/react/components/button/headless.html",
	"docs/react/components/button/recipe.html",
	"docs/react/components/textarea.html",
	"docs/react/components/textarea/styled.html",
	"docs/react/components/textarea/headless.html",
	"docs/react/components/textarea/recipe.html",
	"docs/react/components/input.html",
	"docs/react/components/input/styled.html",
	"docs/react/components/input/headless.html",
	"docs/react/components/input/recipe.html",
	"llms.txt",
	"sitemap.xml",
	"robots.txt",
	"200.html",
	"404.html",
	...FRAMEWORKS.map((framework) => `${framework}.html`),
];

function* walk(dir: string): Generator<string> {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) {
			yield* walk(path);
		} else {
			yield path;
		}
	}
}

const read = (file: string) => readFileSync(join(output, file), "utf8");

/** Every built `.html` file, as a path relative to the output with `/` separators. */
const htmlFiles = () =>
	[...walk(output)]
		.filter((file) => file.endsWith(".html"))
		.map((file) => relative(output, file).split(sep).join("/"));

/** The framework of a file under `docs/<framework>/`, if it's in one. */
const frameworkOf = (file: string) =>
	FRAMEWORKS.find((framework) => file.startsWith(`docs/${framework}/`));

/**
 * Whether a file is the redirect a moved page leaves under a framework
 * (app/data/moved-pages.ts). It's recognised by the map, not by its content,
 * so a real page that turns into a redirect by mistake still fails.
 */
const isMoved = (file: string) =>
	FRAMEWORKS.some((framework) =>
		Object.keys(MOVED_PAGES).some((from) => file === `docs/${framework}${from}.html`),
	);

/** Every built docs page under a framework, without the moved pages' redirects. */
const docsPages = () => htmlFiles().filter((file) => frameworkOf(file) && !isMoved(file));

/** The framework of a landing page, `<framework>.html` at the top level. */
const landingOf = (file: string) => FRAMEWORKS.find((framework) => file === `${framework}.html`);

/** The `content` of every `<meta>` whose `attribute` is `key`, in either attribute order. */
const metaContent = (html: string, attribute: "name" | "property", key: string) =>
	[...html.matchAll(/<meta\b[^>]*>/g)]
		.map(([tag]) => tag)
		.filter((tag) => tag.includes(`${attribute}="${key}"`))
		.map((tag) => tag.match(/content="([^"]*)"/)?.[1]);

const isNoindex = (html: string) => /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html);

const SWITCHER = /^:{2,}framework-switcher(?:[\s{]|$)/;

/**
 * The frameworks a page's markdown covers: those that every
 * `::framework-switcher` on it has a slot for, and all of them without one. The
 * other copies are noindex, and stay out of the sitemap.
 */
function coveredFrameworks(markdown: string): Array<string> {
	const lines = markdown.split(/\r?\n/);
	const switchers: Array<Map<string, Array<string>>> = [];
	let fence: string | undefined;
	for (const [index, line] of lines.entries()) {
		if (fence) {
			if (closesFence(line, fence)) {
				fence = undefined;
			}
			continue;
		}
		fence = opensFence(line);
		if (!fence && SWITCHER.test(line)) {
			switchers.push(readBlock(lines, index).slots);
		}
	}
	return FRAMEWORKS.filter((framework) => switchers.every((slots) => slots.has(framework)));
}

/** Whether a page's markdown has a playground: an `::inkline-example` with `controls`. */
const hasPlayground = (markdown: string) =>
	[...markdown.matchAll(/^:{2,}inkline-example\{([^}]*)\}/gm)].some(([, attributes]) =>
		/(?:^|\s)controls(?:\s|$)/.test(attributes!.replaceAll(/"[^"]*"/g, '""')),
	);

/**
 * Every page in `content/docs`: its file, its path without a framework, what it
 * covers, and whether it has a playground.
 */
const contentPages = () =>
	[...walk(content)]
		.filter((file) => file.endsWith(".md"))
		.map((file) => {
			const source = relative(content, file).split(sep).join("/");
			const markdown = readFileSync(file, "utf8");
			return {
				source,
				path: `/${source}`.replaceAll(/\/\d+\./g, "/").replace(/(?:\/index)?\.md$/, ""),
				covers: coveredFrameworks(markdown),
				playground: hasPlayground(markdown),
			};
		});

/** Every URL the sitemap should list, from the content files and never from the built site. */
const sourceUrls = () => [
	"/",
	...FRAMEWORKS.map((framework) => `/${framework}`),
	...contentPages().flatMap(({ path, covers }) =>
		covers.map((framework) => `/docs/${framework}${path}`),
	),
];

describe("the generated site", () => {
	it.each(files)("has %s", (file) => {
		expect(existsSync(join(output, file))).toBe(true);
	});

	// `generate` copies the items from ui/components, so each is the file the framework's package ships.
	it.each(FRAMEWORKS)("serves every registry item of %s", (framework) => {
		const source = fileURLToPath(
			new URL(`../../../ui/components/dist/registry/${framework}`, import.meta.url),
		);
		const items = readdirSync(source).sort();

		expect(items).toContain("button.json");
		expect(readdirSync(join(output, "r", framework)).sort()).toEqual(items);
		for (const item of items) {
			expect(read(`r/${framework}/${item}`)).toBe(readFileSync(join(source, item), "utf8"));
		}
	});

	// The compiler pages are parked in content/_compiler/, so nothing about the
	// compiler reaches the homepage.
	it("keeps the compiler out of the homepage", () => {
		expect(readFileSync(join(output, "index.html"), "utf8")).not.toMatch(/compil/i);
	});

	// A closed select prerenders its trigger only, so the options and their URLs
	// are checked in versions.test.ts.
	it.each(["index.html", "docs/react/getting-started.html", "vue.html"])(
		"renders the Version select on %s, showing v5",
		(file) => {
			const html = readFileSync(join(output, file), "utf8");
			const trigger = html.match(/<button[^>]*aria-label="Version"[^>]*>.*?<\/button>/s)?.[0];
			expect(trigger).toMatch(/role="combobox"/);
			expect(trigger?.replaceAll(/<[^>]*>/g, "").trim()).toBe("v5");
		},
	);

	it.each([
		["index.html", "react"],
		["docs/react/getting-started.html", "react"],
		...FRAMEWORKS.map((framework) => [`${framework}.html`, framework]),
	])(
		"places the Version select between the Documentation and GitHub links on %s",
		(file, framework) => {
			const header =
				readFileSync(join(output, file), "utf8").match(/<header.*?<\/header>/s)?.[0] ?? "";
			const docs = header.indexOf(`href="/docs/${framework}/getting-started"`);
			const version = header.indexOf('aria-label="Version"');
			const github = header.indexOf('href="https://github.com/inkline/inkline"');
			expect(docs).toBeGreaterThan(-1);
			expect(version).toBeGreaterThan(docs);
			expect(github).toBeGreaterThan(version);
		},
	);

	// The assistant needs a server route a static host doesn't have.
	it("ships no Docus assistant", () => {
		const hits = [...walk(output)].filter((file) =>
			readFileSync(file, "utf8").includes("__docus__/assistant"),
		);
		expect(hits).toEqual([]);
	});
});

describe("framework URLs", () => {
	// B1: each page carries only its framework's examples. The Button's, the
	// Textarea's and the Input's styled, headless and recipe pages each have a
	// `::framework-switcher`. A styled page names its framework in shadcn's URL,
	// since its examples import the copied file, and the others import the package.
	const switcherPages = FRAMEWORKS.flatMap((framework) =>
		[
			"button/styled",
			"button/headless",
			"button/recipe",
			"textarea/styled",
			"textarea/headless",
			"textarea/recipe",
			"input/styled",
			"input/headless",
			"input/recipe",
		].map((page) => [framework, page] as const),
	);
	it.each(switcherPages)(
		"docs/%s/components/%s.html shows only its framework",
		(framework, page) => {
			const html = read(`docs/${framework}/components/${page}.html`);
			expect(html).toContain(
				page.endsWith("/styled") ? `${SITE_URL}/r/${framework}/` : `@inkline/${framework}`,
			);
			for (const other of FRAMEWORKS.filter((value) => value !== framework)) {
				expect(html).not.toMatch(new RegExp(`@inkline/${other}(?![a-z])`));
				expect(html).not.toContain(`${SITE_URL}/r/${other}/`);
			}
		},
	);

	// The Installation page's switchers sit inside `::steps`. A switcher opened
	// with more colons than the steps renders nothing and takes every later step
	// with it, so each copy has to show its own package and all four steps.
	it.each(FRAMEWORKS)(
		"docs/%s/getting-started/installation.html shows its package in every step",
		(framework) => {
			const html = read(`docs/${framework}/getting-started/installation.html`);
			const text = html.replaceAll(/<[^>]+>/g, "").replaceAll("&quot;", '"');
			expect(text).toContain(`npm install @inkline/${framework} @inkline/theme`);
			expect(text).toContain("/inkline/components/button/styled/");
			for (const step of [
				"install-the-packages",
				"set-up-styleframe",
				"add-a-component",
				"use-it",
			]) {
				expect(html).toContain(`<h3 id="${step}"`);
			}
			for (const other of FRAMEWORKS.filter((value) => value !== framework)) {
				expect(text).not.toContain(`npm install @inkline/${other}`);
			}
		},
	);

	// B5 and D11: no docs page is built outside a framework, and the old URLs go.
	it("builds every docs page under a framework", () => {
		const outside = htmlFiles().filter((file) => file.startsWith("docs/") && !frameworkOf(file));
		expect(outside).toEqual([]);
		expect(htmlFiles().filter((file) => file.startsWith("docs/guide"))).toEqual([]);
		expect(existsSync(join(output, "docs/getting-started.html"))).toBe(false);
		expect(existsSync(join(output, "docs/components"))).toBe(false);
	});

	it("builds each docs page once for each framework", () => {
		const pages = htmlFiles()
			.filter((file) => file.startsWith("docs/react/"))
			.map((file) => file.slice("docs/react/".length));
		expect(pages.length).toBeGreaterThan(0);
		for (const framework of FRAMEWORKS) {
			const built = htmlFiles()
				.filter((file) => file.startsWith(`docs/${framework}/`))
				.map((file) => file.slice(`docs/${framework}/`.length));
			expect(built.sort()).toEqual([...pages].sort());
		}
	});

	it("redirects /docs to the first framework's introduction", () => {
		expect(read("docs.html")).toContain(`url=/docs/${FRAMEWORKS[0]}/getting-started"`);
	});

	// D7: links keep the framework. nuxt-schema-org names a page by its canonical
	// URL in the JSON-LD graph, and a `noindex` copy is canonical at another
	// framework's page, so a JSON-LD URL may also be the page's canonical, with or
	// without a `#fragment`. Every other JSON-LD URL, and every href, keeps the rule.
	it("links only to docs pages under a framework, and under the page's own", () => {
		const offenders: Array<string> = [];
		for (const file of htmlFiles()) {
			const html = read(file);
			const own = frameworkOf(file) ?? landingOf(file);
			const prefix = own ? `/docs/${own}/` : new RegExp(`^/docs/(${FRAMEWORKS.join("|")})/`);
			const allowed = (url: string) =>
				typeof prefix === "string" ? url.startsWith(prefix) : prefix.test(url);
			const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
			// Canonical and alternate links are absolute, so this skips them.
			const hrefs = [...html.matchAll(/href="(\/docs[^"]*)"/g)].map((match) => match[1]!);
			const jsonLd = [
				...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs),
			].flatMap(([, json]) =>
				[...json!.matchAll(/https:\/\/inkline\.io(\/docs[^"]*)/g)].map((match) => match[1]!),
			);
			for (const url of hrefs) {
				if (!allowed(url)) {
					offenders.push(`${file}: ${url}`);
				}
			}
			for (const url of jsonLd) {
				if (!allowed(url) && `${SITE_URL}${url.split("#")[0]}` !== canonical) {
					offenders.push(`${file}: ${url}`);
				}
			}
		}
		expect(offenders).toEqual([]);
	});

	it("links the homepage's three docs links to the first framework's introduction", () => {
		const body = read("index.html").match(/<body.*<\/body>/s)?.[0] ?? "";
		const hrefs = [...body.matchAll(/href="(\/docs[^"]*)"/g)].map((match) => match[1]);
		expect(hrefs).toEqual(Array(3).fill(`/docs/${FRAMEWORKS[0]}/getting-started`));
	});

	// D9: a page that covers every framework is canonical at its own URL, with an
	// alternate for each other framework.
	it("gives docs/vue/components/button.html its canonical and alternates", () => {
		const html = read("docs/vue/components/button.html");
		const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map(
			(match) => match[1],
		);
		expect(canonical).toEqual([`${SITE_URL}/docs/vue/components/button`]);
		const alternates = [...html.matchAll(/<link rel="alternate" href="([^"]*)"/g)].map(
			(match) => match[1] ?? "",
		);
		expect(alternates.sort()).toEqual(
			FRAMEWORKS.filter((value) => value !== "vue")
				.map((value) => `${SITE_URL}/docs/${value}/components/button`)
				.sort(),
		);
		expect(isNoindex(html)).toBe(false);
	});

	// D10: the layer names the framework in the title of a framework page, as
	// "{title} for {framework}", and the site's template adds " - Inkline".
	it.each([
		["docs/vue/components/button.html", "Button for Vue - Inkline"],
		["docs/qwik/getting-started.html", "Introduction for Qwik - Inkline"],
	])("titles %s %j", (file, title) => {
		expect(read(file).match(/<title>([^<]*)<\/title>/)?.[1]).toBe(title);
	});

	it("names the framework in the title of every framework page", () => {
		for (const file of docsPages()) {
			const title = read(file).match(/<title>([^<]*)<\/title>/)?.[1];
			expect(title, file).toContain(LABELS[frameworkOf(file)!]);
			expect(title, file).toMatch(/ - Inkline$/);
		}
	});

	it.each(["index.html", "404.html"])("names no framework in the title of %s", (file) => {
		const title = read(file).match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
		for (const label of Object.values(LABELS)) {
			expect(title).not.toContain(`Inkline ${label}`);
			expect(title).not.toContain(`for ${label}`);
		}
	});

	// D10 (descriptions): the layer names the framework in the meta description of a framework
	// page too, so each page's seven copies differ.
	it("names the framework in the description of every framework page", () => {
		for (const file of docsPages()) {
			const [description] = metaContent(read(file), "name", "description");
			expect(description, file).toContain(LABELS[frameworkOf(file)!]);
		}
	});

	it("gives each copy of a docs page its own title and description", () => {
		const pages = new Map<string, { titles: Set<string>; descriptions: Set<string> }>();
		for (const file of docsPages()) {
			const page = file.slice(`docs/${frameworkOf(file)}/`.length);
			const html = read(file);
			const entry = pages.get(page) ?? { titles: new Set(), descriptions: new Set() };
			entry.titles.add(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
			entry.descriptions.add(metaContent(html, "name", "description")[0] ?? "");
			pages.set(page, entry);
		}
		expect(pages.size).toBeGreaterThan(0);
		for (const [page, { titles, descriptions }] of pages) {
			expect(titles.size, page).toBe(FRAMEWORKS.length);
			expect(descriptions.size, page).toBe(FRAMEWORKS.length);
		}
	});
});

// B4: the sitemap lists the homepage and each indexable docs page under each
// framework, once each.
describe("the sitemap", () => {
	it("lists / and every indexable framework page, once each", () => {
		const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) =>
			match[1]!.replace(SITE_URL, ""),
		);
		expect(new Set(locs).size).toBe(locs.length);

		const expected = [
			"/",
			...htmlFiles()
				.filter(landingOf)
				.map((file) => `/${file.replace(/\.html$/, "")}`),
			...docsPages()
				.filter((file) => !isNoindex(read(file)))
				.map((file) => `/${file.replace(/\.html$/, "")}`),
		];
		expect([...locs].sort()).toEqual(expected.sort());

		// A page missing from both the built site and the sitemap passes the check
		// above, so the content files have the last word.
		expect([...locs].sort()).toEqual(sourceUrls().sort());
	});

	// A forgotten slot takes a page's copy out of the sitemap and out of
	// sourceUrls() alike, so the slots are held to the rule on their own. Only a
	// recipe page may stop at React and Vue.
	it("covers all seven frameworks on every page, or React and Vue on a recipe page", () => {
		const partial = contentPages().filter(
			({ source, covers }) =>
				covers.length < FRAMEWORKS.length &&
				!(source.startsWith("04.recipes/") && covers.join() === "react,vue"),
		);
		expect(partial).toEqual([]);
	});

	// Each `<url>` is dated by the last commit that changed its source, or the
	// build day without one (server/routes/sitemap.xml.ts).
	it("dates every URL with a <lastmod> day", () => {
		const urls = [...read("sitemap.xml").matchAll(/<url>([\s\S]*?)<\/url>/g)].map(
			(match) => match[1]!,
		);
		expect(urls).toHaveLength(sourceUrls().length);
		for (const url of urls) {
			expect(url.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
		}
	});
});

// A page that moved, like a recipe page that went under its component, redirects
// from its old URL under every framework (app/data/moved-pages.ts).
describe("moved pages", () => {
	const redirects = Object.entries(MOVED_PAGES).flatMap(([from, to]) =>
		FRAMEWORKS.map((framework) => [`docs/${framework}${from}.html`, `/docs/${framework}${to}`]),
	);

	it.each(redirects)("redirects %s to %s", (file, to) => {
		const html = read(file);
		expect(html).toContain('http-equiv="refresh"');
		expect(html).toContain(`url=${to}"`);
		expect(html).not.toMatch(/<title>/);
	});

	it("redirects from no other docs page", () => {
		const redirecting = docsPages().filter((file) => read(file).includes('http-equiv="refresh"'));
		expect(redirecting).toEqual([]);
	});

	// Every switcher on the Button's, the Textarea's and the Input's styled,
	// headless and recipe pages has all seven slots, and each overview has none, so
	// no copy of the twelve is noindex.
	const componentPages = FRAMEWORKS.flatMap((framework) =>
		[
			"button",
			"button/styled",
			"button/headless",
			"button/recipe",
			"textarea",
			"textarea/styled",
			"textarea/headless",
			"textarea/recipe",
			"input",
			"input/styled",
			"input/headless",
			"input/recipe",
		].map((page) => [framework, page] as const),
	);
	// The overview's `::component-pieces` diagram reads as headless plus recipe
	// equals styled. Each card holds its piece's name, and links to its page
	// under the reader's framework.
	it("draws the Button's three pieces on its overview", () => {
		const html = read("docs/react/components/button.html");
		const diagram = html.match(/<div[^>]*class="component-pieces[^>]*>[\s\S]*?<h2/)?.[0] ?? "";
		expect(diagram).toContain('aria-label="How the pieces fit together"');
		const parts = [
			">Headless<",
			">IButtonBase<",
			'href="/docs/react/components/button/headless"',
			">plus<",
			">Recipe<",
			">useButtonRecipe()<",
			'href="/docs/react/components/button/recipe"',
			">equals<",
			">Styled<",
			">IButton<",
			'href="/docs/react/components/button/styled"',
		].map((part) => diagram.indexOf(part));
		expect(parts.every((at) => at > -1)).toBe(true);
		expect(parts).toEqual([...parts].sort((a, b) => a - b));
	});

	it.each(componentPages)("keeps docs/%s/components/%s.html indexed", (framework, page) => {
		expect(isNoindex(read(`docs/${framework}/components/${page}.html`))).toBe(false);
	});
});

// The Overview of the components, from content/docs/03.components/index.md. What's on its cards is
// `components-hub.test.ts`'s, and this holds the built page to what the docs render from them.
describe("the components' Overview", () => {
	const names = readdirSync(join(content, "03.components"), { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map(({ name }) => name.replace(/^\d+\./, ""));
	/** Every docs page of every component, without a framework, like `/components/button/styled`. */
	const componentPages = contentPages()
		.map(({ path }) => path)
		.filter((path) => path.startsWith("/components/"));
	const cards = (html: string) =>
		[...html.matchAll(/<li[^>]*data-slot="component-card"[\s\S]*?<\/ul><\/li>/g)].map(
			([card]) => card,
		);
	const text = (html: string) =>
		html
			.replaceAll(/<!--[\s\S]*?-->|<[^>]+>/g, "")
			.replaceAll(/\s+/g, " ")
			.trim();

	it.each(FRAMEWORKS)("is the first link under Components in the sidebar for %s", (framework) => {
		const html = read(`docs/${framework}/components.html`);
		const sidebar = html.slice(html.indexOf("<aside"), html.indexOf("</aside>"));
		const [first] = [...sidebar.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].filter(
			([, href]) => href!.startsWith(`/docs/${framework}/components`),
		);

		expect(first?.[1]).toBe(`/docs/${framework}/components`);
		expect(text(first?.[2] ?? "")).toBe("Overview");
	});

	it.each(FRAMEWORKS)(
		"has a card with an inline drawing for each component for %s",
		(framework) => {
			const html = read(`docs/${framework}/components.html`);
			const drawn = cards(html).filter((card) =>
				/<div(?=[^>]* inert)(?=[^>]* aria-hidden="true")[^>]*><svg[^>]*class="inkline-drawing"/.test(
					card,
				),
			);

			expect(drawn).toHaveLength(names.length);
			expect(html.match(/<svg[^>]*class="inkline-drawing"/g)).toHaveLength(names.length);
		},
	);

	it("names the component in each of its card's links", () => {
		const card = cards(read("docs/vue/components.html")).find((html) =>
			html.includes('href="/docs/vue/components/button"'),
		);
		const links = [...(card ?? "").matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(
			([, href, label]) => [href, text(label!)],
		);

		expect(links).toEqual([
			["/docs/vue/components/button", "Button"],
			["/docs/vue/components/button/styled", "Styled of the Button"],
			["/docs/vue/components/button/headless", "Headless of the Button"],
			["/docs/vue/components/button/recipe", "Recipe of the Button"],
		]);
	});

	it.each([
		["raw/docs/components.md", "/raw/docs"],
		["raw/docs/vue/components.md", "/raw/docs/vue"],
	])("links every component's pages in %s", (file, base) => {
		const raw = read(file);
		expect(componentPages.length).toBeGreaterThan(names.length);
		expect(componentPages.filter((path) => !raw.includes(`](${base}${path}.md)`))).toEqual([]);
	});

	it("is in the sitemap for every framework, and in llms.txt", () => {
		const sitemap = read("sitemap.xml");
		for (const framework of FRAMEWORKS) {
			expect(sitemap).toContain(`<loc>${SITE_URL}/docs/${framework}/components</loc>`);
		}
		expect(read("llms.txt")).toContain(`(${SITE_URL}/raw/docs/components.md)`);
	});

	// The drawings are 60 KB of text, so only the page that shows them loads them.
	it("keeps the drawings out of the other pages' scripts", () => {
		const scripts = readdirSync(join(output, "_nuxt")).filter(
			(file) => file.endsWith(".js") && read(`_nuxt/${file}`).includes("inkline-drawing"),
		);
		expect(scripts).toHaveLength(1);
		expect(read("docs/vue/components/button.html")).not.toContain(scripts[0]);
	});
});

// The playground's frame keeps the height of the layout its width gives the
// embed, so the page doesn't jump as it loads: the controls sit beside the
// example from 640px wide up, and stack under it below.
describe("the playground's frame", () => {
	const css = readdirSync(join(output, "_nuxt"))
		.filter((file) => file.endsWith(".css"))
		.map((file) => read(`_nuxt/${file}`))
		.find((text) => text.includes(".inkline-example-frame"));
	// The height rule outside the container query, and the one inside it.
	const wide = css?.match(
		/(?:^|\})[^{}@]*\.inkline-example-frame[^{}]*\{height:var\((--[\w-]+)\)\}/,
	)?.[1];
	const narrow = css?.match(
		/@container \(width<640px\)\{[^{}]*\.inkline-example-frame[^{}]*\{height:var\((--[\w-]+)\)\}\}/,
	)?.[1];
	// Each example's wrapper, with the two heights its frame keeps until the
	// example reports its own.
	const heights = (html: string) =>
		[...html.matchAll(/<div class="my-5" style="([^"]*)"/g)].map(([, style = ""]) => {
			const value = (name?: string) => style.match(new RegExp(`${name}:([^;]+);`))?.[1];
			return { wide: value(wide), narrow: value(narrow) };
		});

	it("swaps the frame's height below the embed's 640px breakpoint", () => {
		expect(wide).toBeDefined();
		expect(narrow).toBeDefined();
		expect(narrow).not.toBe(wide);
	});

	it("keeps the Button playground at 420px wide and 1304px narrow", () => {
		const html = read("docs/react/components/button/styled.html");
		// The playground is the first example under Examples.
		const [playground] = heights(html.slice(html.indexOf('id="examples"')));
		expect(playground).toEqual({ wide: "420px", narrow: "1304px" });
	});

	it("keeps one height for an example without height-narrow", () => {
		const all = heights(read("docs/react/components/switch/styled.html"));
		expect(all.length).toBeGreaterThan(0);
		for (const { wide, narrow } of all) {
			expect(wide).toBeDefined();
			expect(narrow).toBe(wide);
		}
	});
});

// A playground on Astro shows React, and its frame says so in a note under it,
// in the prerendered HTML, so no page says it in prose.
describe("the playground's note", () => {
	const playgroundPages = contentPages()
		.filter(({ playground }) => playground)
		.map(({ path }) => path);
	const notes = (html: string) =>
		[...html.matchAll(/<p[^>]*class="[^"]*\binkline-example-note\b[^>]*>([^<]*)<\/p>/g)].map(
			([, text]) => text,
		);

	it.each(playgroundPages)("names React under the frame on Astro's %s", (path) => {
		expect(notes(read(`docs/astro${path}.html`))).toEqual([
			"This playground shows React, since Astro&#39;s static build renders an example with its first props only.",
		]);
	});

	it.each(playgroundPages)("has no note on React's %s", (path) => {
		expect(notes(read(`docs/react${path}.html`))).toEqual([]);
	});
});

// D12: every URL llms.txt lists is built, the framework-neutral markdown twins
// included, which no page links to any more.
describe("markdown twins", () => {
	// The way the static hosts resolve a URL: the file, then `.html`, then `/index.html`.
	const resolves = (path: string) =>
		[path, `${path}.html`, `${path}/index.html`].some((file) => {
			const full = join(output, decodeURIComponent(file));
			return existsSync(full) && statSync(full).isFile();
		});

	// Every markdown link to this site in `text`, as a path, with its anchor.
	const sameSiteUrls = (text: string) =>
		[...text.matchAll(/\]\(((?:https:\/\/inkline\.io)?\/[^)\s]*)\)/g)].map((match) =>
			match[1]!.replace(SITE_URL, ""),
		);
	const unresolved = (text: string) =>
		sameSiteUrls(text).filter((url) => !resolves(url.split("#")[0]!));

	it("builds every same-site URL in llms.txt", () => {
		expect(sameSiteUrls(read("llms.txt")).length).toBeGreaterThan(0);
		expect(unresolved(read("llms.txt"))).toEqual([]);
	});

	it("keeps only React's examples in React's copy, without the switchers' lines", () => {
		const react = read("raw/docs/react/components/button/styled.md");
		expect(react).toContain(`${SITE_URL}/r/react/`);
		for (const framework of FRAMEWORKS.filter((framework) => framework !== "react")) {
			expect(react).not.toContain(`@inkline/${framework}`);
			expect(react).not.toContain(`${SITE_URL}/r/${framework}/`);
		}
		expect(react).not.toMatch(/^:+framework-switcher/m);
		expect(react).not.toMatch(new RegExp(`^#(${FRAMEWORKS.join("|")})\\s*$`, "m"));
	});

	// `::add-component` shows Inkline's command first and shadcn's second, in the
	// page and in both its raw copies.
	const shadcnAdd = (framework: string) =>
		`npx shadcn@4 add ${SITE_URL}/r/${framework}/button.json`;

	it.each(FRAMEWORKS)(
		"shows both add commands, Inkline's first, on the styled Button for %s",
		(framework) => {
			const html = read(`docs/${framework}/components/button/styled.html`)
				.replaceAll(/<script[\s\S]*?<\/script>/g, "")
				.replaceAll(/<[^>]+>/g, "");
			const raw = read(`raw/docs/${framework}/components/button/styled.md`);
			for (const text of [html, raw]) {
				const inkline = text.indexOf("npx inkline add button");
				expect(inkline).toBeGreaterThan(-1);
				expect(text.indexOf(shadcnAdd(framework))).toBeGreaterThan(inkline);
			}
			expect(raw).not.toMatch(/^:+add-component/m);
		},
	);

	it("leaves the framework to fill in on the neutral copy's shadcn command", () => {
		const neutral = read("raw/docs/components/button/styled.md");
		expect(neutral).toContain("npx inkline add button");
		expect(neutral).toContain(shadcnAdd("<framework>"));
	});

	/** Every page a reader sees: the HTML pages and the raw copies. */
	const readerPages = () =>
		[...walk(output)]
			.filter((file) => /\.(?:html|md)$/.test(file))
			.map((file) => relative(output, file).split(sep).join("/"));

	// A page's own URLs name its framework, and the neutral copies' stand for all seven.
	it("serves a registry item at every URL the shadcn commands show", () => {
		const shown = new Set<string>();
		const broken: Array<string> = [];
		for (const file of readerPages()) {
			const text = read(file)
				.replaceAll(/<script[\s\S]*?<\/script>/g, "")
				.replaceAll(/<\/?(?!framework>)[^>]+>/g, "\n");
			for (const [, args] of text.matchAll(/npx shadcn@4 add (.+)/g)) {
				for (const url of args!.trim().split(/\s+/)) {
					// Inkline Pro's items come from its own endpoint, for a license key, and not from the site.
					if (url.startsWith("@")) {
						continue;
					}
					shown.add(url);
					const items = url.includes("<framework>")
						? FRAMEWORKS.map((framework) => url.replace("<framework>", framework))
						: [url];
					const served = items.every(
						(item) =>
							item.startsWith(`${SITE_URL}/r/`) &&
							existsSync(join(output, item.slice(SITE_URL.length))),
					);
					if (!served) {
						broken.push(`${file}: ${url}`);
					}
				}
			}
		}
		for (const framework of [...FRAMEWORKS, "<framework>"]) {
			expect([...shown]).toContain(`${SITE_URL}/r/${framework}/button.json`);
		}
		expect(broken).toEqual([]);
	});

	// The badge comes from the folder's `.navigation.yml`, through the docs theme.
	it("shows the Pro badge on the Data Table in the sidebar, and on no other entry", () => {
		for (const framework of FRAMEWORKS) {
			const badged = [
				...read(`docs/${framework}/pro.html`).matchAll(
					/<(?:a|button)\b[^>]*>(?:(?!<\/(?:a|button)>)[\s\S])*docs-sidebar-badge\b[\s\S]*?<\/(?:a|button)>/g,
				),
			].map(([entry]) =>
				entry
					.replaceAll(/<[^>]+>/g, " ")
					.replaceAll(/\s+/g, " ")
					.trim(),
			);
			expect(new Set(badged), framework).toEqual(new Set(["Data Table Pro"]));
		}
	});

	// The grouping itself is `navigation.test.ts`'s. This holds the sidebar to it, and the links
	// to the previous and next pages to the sidebar.
	it("lists the components by category in the sidebar, and links the pages in that order", () => {
		for (const framework of FRAMEWORKS) {
			const base = `/docs/${framework}/components/`;
			const html = read(`docs/${framework}/components/button.html`);
			const sidebar = html.slice(html.indexOf("<aside"), html.indexOf("</aside>"));
			const headings = [
				...sidebar.matchAll(/<div data-state="open"[^>]*>(?:<!--[\s\S]*?-->)*<span[^>]*>([^<]+)</g),
			].map(([, title]) => title!.trim());
			expect(
				headings.filter((title) => CATEGORIES.includes(title)),
				framework,
			).toEqual(CATEGORIES);

			const links = [...sidebar.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(([, href]) => href!);
			const pages = links.filter((href, index) => links.indexOf(href) === index);
			const wrong = pages.flatMap((href, index) => {
				if (!href.startsWith(base)) {
					return [];
				}
				const shown = [
					...read(`${href.slice(1)}.html`).matchAll(
						/<a\b[^>]*\bhref="([^"]+)"[^>]*>(?:(?!<\/a>)[\s\S])*data-slot="linkDescription"/g,
					),
				].map(([, link]) => link);
				const around = [pages[index - 1], pages[index + 1]].filter(Boolean);
				return shown.join() === around.join() ? [] : [`${href}: ${shown.join(" and ")}`];
			});
			expect(pages.filter((href) => href.startsWith(base)).length, framework).toBeGreaterThan(0);
			expect(wrong, framework).toEqual([]);
		}
	});

	it("sends no reader into node_modules for an Inkline package", () => {
		const hits = readerPages().filter((file) => read(file).includes("node_modules/@inkline"));
		expect(hits).toEqual([]);
	});

	it("keeps every framework's examples in the neutral copy", () => {
		const neutral = read("raw/docs/components/button/headless.md");
		for (const framework of FRAMEWORKS) {
			expect(neutral).toContain(`@inkline/${framework}`);
		}
	});

	it.each(["raw/docs/components/button/styled.md", "raw/docs/react/components/button/styled.md"])(
		"links %s only to built files",
		(file) => {
			expect(sameSiteUrls(read(file)).length).toBeGreaterThan(0);
			expect(unresolved(read(file))).toEqual([]);
		},
	);

	it("shows the first framework a switcher covers, with the layer's note, where a page misses one", () => {
		const chip = read("raw/docs/svelte/recipes/chip.md");
		expect(chip).toContain("src/components/Chip.tsx");
		expect(chip).toContain("Not available for Svelte, showing React.");
	});

	it("builds the Button's contract, and llms.txt lists it and says how to ask for one framework", () => {
		expect(existsSync(join(output, "raw/docs/components/button.yaml"))).toBe(true);
		const llms = read("llms.txt");
		expect(llms).toContain(`(${SITE_URL}/raw/docs/components/button.yaml)`);
		expect(llms).toContain("/raw/docs/<framework>/<page>.md");
	});
});

// D13: a landing page for each framework, at /<framework>, built from
// app/data/frameworks.ts, and no other one-segment page.
describe("the framework landing pages", () => {
	it("builds only the homepage, the redirect, the error pages and the seven at the top level", () => {
		const top = htmlFiles().filter((file) => !file.includes("/"));
		expect(top.sort()).toEqual(
			[
				"index.html",
				"200.html",
				"404.html",
				"docs.html",
				...FRAMEWORKS.map((f) => `${f}.html`),
			].sort(),
		);
	});

	it.each(LANDING_FRAMEWORKS)("builds $value.html for $label", ({ value, label, install }) => {
		const html = read(`${value}.html`);
		expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
		const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
		expect(title).toContain(label);
		expect(title.match(/Inkline/g)).toHaveLength(1);
		expect(html).toMatch(/<meta name="description" content="[^"]+"/);
		const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map(
			(match) => match[1],
		);
		expect(canonical).toEqual([`${SITE_URL}/${value}`]);
		expect(html).toContain(install);
		expect(html).toContain(`href="/docs/${value}/getting-started"`);
	});

	// The homepage and the seven landing pages share public/share.png as their card.
	it.each(["index", ...FRAMEWORKS])("gives %s.html the share image and a large card", (page) => {
		const html = read(`${page}.html`);
		expect(metaContent(html, "property", "og:image")).toEqual([`${SITE_URL}/share.png`]);
		expect(metaContent(html, "property", "og:image:width")).toEqual(["1200"]);
		expect(metaContent(html, "property", "og:image:height")).toEqual(["630"]);
		expect(metaContent(html, "name", "twitter:card")).toEqual(["summary_large_image"]);
		expect(metaContent(html, "name", "twitter:image")).toEqual([`${SITE_URL}/share.png`]);
	});

	it("ships share.png as a 1200 × 630 PNG", () => {
		const png = readFileSync(join(output, "share.png"));
		expect(png.subarray(0, 8)).toEqual(
			Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
		);
		// The IHDR chunk: width at bytes 16 to 19 and height at 20 to 23, big-endian.
		expect(png.toString("ascii", 12, 16)).toBe("IHDR");
		expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
		expect(png.length).toBeLessThan(300 * 1024);
	});

	// D13a: each page shows its own package only.
	it.each(FRAMEWORKS)("shows only @inkline/%s on its landing page", (framework) => {
		const html = read(`${framework}.html`);
		expect(html).toContain(`@inkline/${framework}`);
		for (const other of FRAMEWORKS.filter((value) => value !== framework)) {
			expect(html).not.toMatch(new RegExp(`@inkline/${other}(?![a-z])`));
		}
	});
});
