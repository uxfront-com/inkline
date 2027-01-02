import { globSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { LANDING_FRAMEWORKS } from "../app/data/frameworks.ts";
import { addCommands } from "../app/lib/add-component.ts";

/**
 * Holds the docs to the copied components: each one's page adds it by its name in
 * the registry, every import names a file or an entry that exists, every command is
 * one a check runs, and no page tells a reader to theme a prebuilt component.
 *
 * Inkline Pro's Data Table takes a license key, so its commands are its own, and
 * `inkline-pro.test.ts` holds them.
 *
 * Reads the registry items, so it runs after a build of `@inkline/components` and
 * `pro/components`.
 */
const root = fileURLToPath(new URL("../../../", import.meta.url));
const read = (path: string) => readFileSync(`${root}${path}`, "utf8");

const DOCS = "apps/docs/content/docs";
const FRAMEWORKS = LANDING_FRAMEWORKS.map(({ value }) => value);

const pages = globSync(`${DOCS}/**/*.md`, { cwd: root })
	.sort()
	.map((path) => ({ path: path.slice(DOCS.length + 1), text: read(path) }));
const landing = { path: "app/data/frameworks.ts", text: read("apps/docs/app/data/frameworks.ts") };
const contract = {
	path: "button.yaml",
	text: read("apps/docs/public/raw/docs/components/button.yaml"),
};

/** Each package's exports, by entry, from its API report. */
const entries = new Map(
	FRAMEWORKS.map((framework) => [
		framework,
		(
			JSON.parse(read(`ui/${framework}/test/api.json`)) as {
				entries: Record<string, Array<string>>;
			}
		).entries,
	]),
);

interface RegistryItem {
	files?: Array<{ target: string; content: string }>;
}

/** Each framework's copied files, by their path under `src/inkline/` as an import writes it. */
const copied = new Map(
	FRAMEWORKS.map((framework) => [
		framework,
		new Map(
			globSync(`{ui,pro}/components/dist/registry/${framework}/*.json`, { cwd: root }).flatMap(
				(item) =>
					((JSON.parse(read(item)) as RegistryItem).files ?? []).map(
						({ target, content }) =>
							[target.replace("src/inkline/", "").replace(/\.tsx?$/, ""), content] as const,
					),
			),
		),
	]),
);

/** The styled components' names in the registry, like `radio-group` for `IRadioGroup`. */
const items = entries.get("react")!["./styled"]!.map((name) =>
	name
		.slice(1)
		.replaceAll(/(?<!^)([A-Z])/g, "-$1")
		.toLowerCase(),
);
// The Accordion's and the Checkbox Group's items, the Dropdown Menu's parts and the Toolbar's separator
// come with the component they go in, so they have no page of their own.
const PARTS = new Set([
	"accordion-item",
	"checkbox-group-item",
	"dropdown-menu-checkbox-item",
	"dropdown-menu-group",
	"dropdown-menu-item",
	"dropdown-menu-radio-group",
	"dropdown-menu-radio-item",
	"dropdown-menu-separator",
	"toolbar-separator",
]);
const ownItems = items.filter((item) => !PARTS.has(item));
// An item whose page has another name: the Toaster is added on the Toast's page.
const PAGE_NAMES: Record<string, string> = {
	toaster: "toast",
};

/** The page a component is added on: its styled page, or its recipe page when it has no other. */
function ownPage(item: string) {
	const name = PAGE_NAMES[item] ?? item;
	return (
		pages.find(({ path }) =>
			new RegExp(`^03\\.components/\\d+\\.${name}/1\\.styled\\.md$`).test(path),
		) ?? pages.find(({ path }) => new RegExp(`^04\\.recipes/\\d+\\.${name}\\.md$`).test(path))
	);
}

/** Inkline Pro's own add commands, which `::add-component` doesn't write. */
const PRO_COMMAND = /: npx (?:inkline add data-table|shadcn@4 add @inkline-pro\/data-table)$/;

/** Every `::add-component` in `text`, as its registry names. */
function added(text: string): Array<string> {
	return [...text.matchAll(/^:{2,}add-component\{name="([^"]+)"\}/gm)].flatMap(([, names]) =>
		names!.split(" "),
	);
}

/** The frameworks a copied file belongs to, by its extension or Angular's `i-` name. */
function frameworksOf(path: string): Array<string> {
	const extension = /\.(vue|svelte|astro)$/.exec(path)?.[1];
	if (extension !== undefined) {
		return [extension];
	}
	return /\/i-[^/]+$/.test(path) ? ["angular"] : ["react", "solid", "qwik"];
}

/** The names inside the braces of an import. */
function named(names: string): Array<string> {
	return (/\{([^}]*)\}/.exec(names)?.[1] ?? "")
		.split(",")
		.map((name) => name.trim().replace(/^type /, ""))
		.filter(Boolean);
}

/** Every import of a copied file in `text`, with each framework it's for. */
function copiedImports(text: string) {
	return [
		...text.matchAll(/import\s+(?:type\s+)?([^;"']+?)\s+from\s+"(?:\.{1,2}\/)+inkline\/([^"]+)"/g),
	].flatMap(([line, names, path]) =>
		frameworksOf(path!).map((framework) => ({
			line: line.replaceAll(/\s+/g, " "),
			names: named(names!),
			path: path!,
			framework,
		})),
	);
}

/** Every line of `text`'s code blocks in one of `languages`, optionally in the file `title`. */
function code(text: string, languages: string, title = ""): Array<string> {
	return [
		...text.matchAll(
			new RegExp(`^\`\`\`(?:${languages})\\b${title}.*\\n([\\s\\S]*?)^\`\`\``, "gm"),
		),
	].map(([, block]) => block!);
}

/** Each match of `pattern` in `sources`, as `<path>: <match>`. */
function find(sources: ReadonlyArray<{ path: string; text: string }>, pattern: RegExp) {
	return sources.flatMap(({ path, text }) =>
		[...text.matchAll(pattern)].map(
			([match]) => `${path}: ${match.trim().replaceAll(/\s+/g, " ")}`,
		),
	);
}

describe("addCommands", () => {
	it("gives Inkline's command first, then shadcn's, which reads the item from the site", () => {
		expect(addCommands("button", "vue")).toEqual([
			{ label: "Inkline", code: "npx inkline add button" },
			{
				label: "shadcn",
				code: "npx shadcn@4 add https://inkline.io/r/vue/button.json",
			},
		]);
	});

	it("adds several components with one command", () => {
		expect(addCommands("field input", "react").map((command) => command.code)).toEqual([
			"npx inkline add field input",
			"npx shadcn@4 add https://inkline.io/r/react/field.json https://inkline.io/r/react/input.json",
		]);
	});

	it("refuses an empty name", () => {
		expect(() => addCommands(" ", "react")).toThrow("needs a name");
	});
});

describe("the pages that add a component", () => {
	it("finds the registry items, which a build of @inkline/components writes", () => {
		for (const framework of FRAMEWORKS) {
			expect(copied.get(framework)!.size, framework).toBeGreaterThan(0);
		}
	});

	it.each(ownItems)("adds %s on its own page", (item) => {
		const page = ownPage(item);
		expect(page, `${item} has no styled page and no recipe page`).toBeDefined();
		expect(added(page!.text), page!.path).toContain(item);
	});

	it.each(ownItems)("shows the copied import of %s in every framework", (item) => {
		const text = ownPage(item)!.text;
		const shown = new Set(copiedImports(text).map(({ framework }) => framework));
		if (item !== "toaster") {
			expect([...shown].sort()).toEqual([...FRAMEWORKS].sort());
			return;
		}
		// The Toaster is the one exception. The Astro Toaster runs no script, so it shows no
		// toast, and Astro's slot copies the Toaster for React and renders it with `client:load`.
		expect([...shown].sort()).toEqual(FRAMEWORKS.filter((f) => f !== "astro").sort());
		const astro = code(text, "astro");
		expect(
			astro.some(
				(block) =>
					/import IToaster from "(?:\.{1,2}\/)+inkline\/components\/toast\/styled\/IToaster";/.test(
						block,
					) && block.includes("<IToaster client:load"),
			),
			"an Astro block with the React Toaster and client:load",
		).toBe(true);
	});

	it("names only components the registry has", () => {
		const unknown = pages.flatMap(({ path, text }) =>
			added(text)
				.filter((name) => !items.includes(name))
				.map((name) => `${path}: ${name}`),
		);
		expect(unknown).toEqual([]);
	});

	it("writes no add command by hand, so the two tabs stay the one source", () => {
		const byHand =
			/^\s*(?:npx|pnpm dlx|yarn dlx|bunx) (?:inkline|shadcn@\S+) add (?!.*--(?:overwrite|path)).*$/gm;
		expect(find(pages, byHand).filter((command) => !PRO_COMMAND.test(command))).toEqual([]);
	});
});

describe("the imports in the docs", () => {
	it("import from a package only names its entries export", () => {
		const wrong = [...pages, landing, contract].flatMap(({ path, text }) =>
			[
				...text.matchAll(/import\s+(?:type\s+)?(\{[^}]*\})\s+from\s+"@inkline\/(\w+)(\/\w+)?"/g),
			].flatMap(([, names, framework, entry = ""]) => {
				const exported = entries.get(framework!);
				// `@inkline/theme` isn't a framework's package, and has no report.
				if (exported === undefined) {
					return [];
				}
				return named(names!)
					.filter((name) => !exported[`.${entry}`]?.includes(name))
					.map((name) => `${path}: ${name} from @inkline/${framework}${entry}`);
			}),
		);
		expect(wrong).toEqual([]);
	});

	it("import only copied files the registry writes, and names they export", () => {
		const wrong = [...pages, landing].flatMap(({ path, text }) =>
			copiedImports(text)
				.filter(({ names, path: file, framework }) => {
					const content = copied.get(framework)!.get(file);
					return (
						content === undefined ||
						names.some((name) => !new RegExp(`export[^;{]*\\b${name}\\b`).test(content))
					);
				})
				.map(({ line, framework }) => `${path}: ${framework}: ${line}`),
		);
		expect(wrong).toEqual([]);
	});

	it("take the prebuilt look only under Getting started", () => {
		const others = pages.filter(({ path }) => !path.startsWith("01.getting-started/"));
		expect(find(others, /@inkline\/\w+\/(?:styled|css)"/g)).toEqual([]);
	});

	it("name no /headless entry, since the package's own entry is the headless one", () => {
		expect(
			find([...pages, landing, contract], /@inkline\/[\w<>]+\/headless|`\/headless`/g),
		).toEqual([]);
	});
});

// A command a reader pastes is one a check runs: `test:registry`, `test:packages`,
// the `inkline` command's own tests, or an app's scripts. Inkline 4's two run with
// its own version.
const PACKAGE = String.raw`(?:@inkline(?:-pro)?/\w+|@styleframe/\w+|styleframe|@qwik\.dev/\w+@2\.0\.0-rc\.5|typescript(?:@6)?)`;
const KNOWN_COMMANDS = [
	new RegExp(`^npm install (?:-D )?(?:--save-exact )?${PACKAGE}(?: ${PACKAGE})*$`),
	/^npx inkline (?:add|diff) [a-z -]+?(?: --overwrite| --path \S+)?$/,
	/^npx shadcn@4 add @inkline-pro\/data-table$/,
	/^npx styleframe build$/,
	/^npx inkline@2 (?:init|generate)/,
	/^npm run (?:dev|build)$/,
];

describe("what the docs tell a reader to do", () => {
	it("runs only commands a check runs", () => {
		const unknown = pages
			.filter(({ path }) => /^(?:01\.getting-started|03\.components)\//.test(path))
			.flatMap(({ path, text }) =>
				code(text, "bash|sh")
					.flatMap((block) => block.trim().split("\n"))
					.filter((line) => line && !KNOWN_COMMANDS.some((known) => known.test(line)))
					.map((line) => `${path}: ${line}`),
			);
		expect(unknown).toEqual([]);
	});

	it("says nothing about loading a theme beside a prebuilt stylesheet", () => {
		const stale =
			/treeshake|both\s+stylesheets|your\s+theme\s+(?:loads\s+)?second|loads\s+after\s+the\s+package|no\s+stylesheet|without\s+Inkline's\s+look|fixed\s+when\s+Inkline\s+is\s+built|styleframe init/gi;
		expect(find(pages, stale)).toEqual([]);
	});

	it("fills a slot in Angular, which exports a directive for each one", () => {
		const stale = /available\s+in\s+Angular\s+yet|Angular\s+yet[.,]|Angular can't (?:fill|show)/g;
		expect(find(pages, stale)).toEqual([]);
	});

	// In the theme's config, the recipe's classes come later in the stylesheet and win.
	it("changes a component in its copied recipe file, and not in styleframe.config.ts", () => {
		const rule = new RegExp(`selector\\(\\s*["'\`]\\.(?:${items.join("|")})\\b[^,]*`, "g");
		const configs = pages.flatMap(({ path, text }) =>
			code(text, "ts", String.raw` \[styleframe\.config\.ts\]`).map((block) => ({
				path,
				text: block,
			})),
		);
		expect(find(configs, rule)).toEqual([]);
	});

	// Styleframe exports a recipe registered as `button` under `buttonRecipe` too, the name
	// the copied Button's file exports. An app with both fails to build.
	it("registers no recipe under a name a copied recipe file takes", () => {
		const taken = new Set(
			[...copied.get("react")!]
				.filter(([path]) => path.endsWith(".styleframe"))
				.flatMap(([, content]) =>
					[...content.matchAll(/export const (\w+)Recipe\b/g)].map(([, name]) => name!),
				),
		);
		expect(taken.size).toBeGreaterThan(0);
		const registered = pages.flatMap(({ path, text }) =>
			code(text, "ts", String.raw` \[[^\]]*styleframe[^\]]*\]`).flatMap((block) =>
				[...block.matchAll(/export const (\w+) =/g)]
					.filter(([, name]) => taken.has(name!))
					.map(([match]) => `${path}: ${match}`),
			),
		);
		expect(registered).toEqual([]);
	});
});
