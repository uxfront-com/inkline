import { globSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { LANDING_FRAMEWORKS } from "../app/data/frameworks.ts";

/**
 * Holds the pages of Inkline Pro to what `pnpm run test:registry` runs, to its endpoint and to its
 * license, so a reader never pastes a command, a key's name or a `components.json` that no check has
 * tried. It reads what `pro/components` built, so it runs after a build.
 */
const root = fileURLToPath(new URL("../../../", import.meta.url));
const read = (path: string) => readFileSync(`${root}${path}`, "utf8");

const DOCS = "apps/docs/content/docs";
const FRAMEWORKS = LANDING_FRAMEWORKS.map(({ value }) => value);
/** Where the endpoint is for a buyer. The check runs it on the machine instead. */
const ENDPOINT = "https://pro.inkline.io";
/** Where people subscribe and start the trial. */
const CHECKOUT = "https://buy.polar.sh/polar_cl_E6IrAUv3jkAnYH8s2hrVPOuPDhF8WyyjSDlvM002Xcs";

const load = (pattern: string) =>
	globSync(`${DOCS}/${pattern}`, { cwd: root })
		.sort()
		.map((path) => ({ path: path.slice(DOCS.length + 1), text: read(path) }));
const all = load("**/*.md");
const pro = [...load("05.pro/*.md"), ...load("03.components/*.data-table/*.md")];
const page = (path: string) => {
	const found = pro.find((candidate) => candidate.path === path);
	if (!found) {
		throw new Error(`no page at ${path}`);
	}
	return found.text;
};
const installation = page("05.pro/01.installation.md");
const license = page("05.pro/02.license.md");
// The check's own route, with a stand-in for the endpoint it starts, so `componentsJson()` writes the
// buyers' address and nothing runs.
vi.doMock(`${root}pro/endpoint/scripts/local.ts`, () => ({
	startEndpoint: () =>
		Promise.resolve({
			url: ENDPOINT,
			upload: () => ({ status: 0, output: "" }),
			stop: () => Promise.resolve(),
		}),
	startPolar: () => Promise.resolve({ url: "", stop: () => Promise.resolve() }),
}));
const { ITEM, KEY_VARIABLE, NAMESPACE, startRoute } =
	await import("../../../tooling/registry-check/src/route.ts");
const route = await startRoute();

/** The text with each line break and run of spaces as one space, since the pages wrap. */
const flat = (text: string) => text.replaceAll(/\s+/g, " ");

/** The body of each code block in one of `languages`. */
function code(text: string, languages: string): Array<string> {
	return [
		...text.matchAll(new RegExp(`^\`\`\`(?:${languages})\\b.*\\n([\\s\\S]*?)^\`\`\``, "gm")),
	].map(([, block]) => block!);
}

/** The shadcn the check runs, like `shadcn@4.24.1`. Its file runs the check, so it's read as text. */
const pinned = /const SHADCN = "(shadcn@(\d+)[^"]*)"/.exec(
	read("tooling/registry-check/src/cli.ts"),
);
const SHADCN_COMMAND = `npx shadcn@${pinned?.[2]} add ${NAMESPACE}/${ITEM}`;
const PACKAGES = `${NAMESPACE}/(?:${FRAMEWORKS.join("|")})`;
/** Every command the pages may show: the check's own, and npm's install of the package it installs. */
const COMMANDS = [
	new RegExp(`^npx inkline (?:add|diff) ${ITEM}$`),
	new RegExp(`^${SHADCN_COMMAND}$`),
	new RegExp(`^npm install ${PACKAGES}$`),
	new RegExp(`^npm install --save-exact ${PACKAGES}@<version>$`),
	new RegExp(`^export ${KEY_VARIABLE}="<your key>"$`),
	new RegExp(`^\\$env:${KEY_VARIABLE} = "<your key>"$`),
];

describe("the commands in the Pro pages", () => {
	it("are the ones the registry check runs", () => {
		const unknown = pro.flatMap(({ path, text }) =>
			code(text, "bash|sh|powershell")
				.flatMap((block) => block.trim().split("\n"))
				.filter((line) => line && !COMMANDS.some((known) => known.test(line)))
				.map((line) => `${path}: ${line}`),
		);
		expect(unknown).toEqual([]);
	});

	it.each(["05.pro/01.installation.md", "03.components/59.data-table/1.styled.md"])(
		"show both ways to add the item on %s",
		(path) => {
			const lines = code(page(path), "bash").flatMap((block) => block.trim().split("\n"));
			expect(lines).toContain(`npx inkline add ${ITEM}`);
			expect(lines).toContain(SHADCN_COMMAND);
		},
	);

	it("install a covered version again, with its look, in every framework", () => {
		const shown = code(installation, "bash").filter((block) => block.includes("--save-exact"));
		expect(shown).toEqual(
			FRAMEWORKS.map(
				(framework) =>
					`npm install --save-exact ${NAMESPACE}/${framework}@<version>\nnpx inkline add ${ITEM}\n`,
			),
		);
	});

	it("name the key's variable as the commands read it", () => {
		const named = pro.flatMap(({ text }) => text.match(/\b[A-Z]+(?:_[A-Z]+)*_KEY\b/g) ?? []);
		expect(new Set(named)).toEqual(new Set([KEY_VARIABLE]));
		expect(code(installation, "bash").join("")).toContain(`export ${KEY_VARIABLE}=`);
		expect(code(installation, "powershell").join("")).toContain(`$env:${KEY_VARIABLE} =`);
		expect(code(installation, "yaml").join("")).toContain(
			`${KEY_VARIABLE}: \${{ secrets.${KEY_VARIABLE} }}`,
		);
	});
});

describe("components.json on the Installation page", () => {
	const shown = code(installation, "json").map((block) => JSON.parse(block) as unknown);

	it("is the one the registry check writes, at the buyers' address, in every framework", () => {
		expect(shown).toEqual(
			FRAMEWORKS.map((framework) => JSON.parse(route.componentsJson(framework)) as unknown),
		);
	});
});

describe("what the Pro pages say", () => {
	it("a revoked key works for as long as the endpoint keeps an answer", () => {
		const hours = /export const KEPT_HOURS = (\d+);/.exec(
			read("pro/endpoint/src/cached-keys.ts"),
		)?.[1];
		expect(hours).toBe("1");
		expect(flat(installation)).toMatch(
			/A key that's revoked[^.]*can work for up to one hour more\./,
		);
	});

	it("links the license, and says that the file decides", () => {
		const files = license.match(/https:\/\/github\.com\/[^)\s]+\/blob\/[^)\s]+/g);
		expect(new Set(files)).toEqual(
			new Set(["https://github.com/uxfront-com/inkline/blob/main/pro/LICENSE"]),
		);
		expect(flat(license)).toContain("Where this page and the file differ, the file decides.");
	});

	// Each of the license's numbers, in the file's words and in the page's.
	it.each([
		["the trial", /30 days/, /for free for 30 days/],
		["the time to fix a breach", /30 days/, /you have 30 days to fix/],
		["the warranty", /12 months/, /within 12 months of the day you bought it/],
		["the year of updates", /year/, /every version we release in the year after/],
		[
			"what each paid year adds",
			/yearly subscription\. Each year you pay for adds every version we release in that year\./,
			/Each year you pay for adds every version we release in that year\./,
		],
		[
			"what stays after a cancellation",
			/If you cancel, or a payment fails, you keep every version your license covered up to the end of the last year you paid for/,
			/If you cancel, or a payment fails, you keep every version your license covered up to the end of the last year you paid for/,
		],
		[
			"who needs one",
			/each developer/i,
			/a license for each developer who works on the front-end code/,
		],
	])("agrees with the license on %s", (_name, inFile, onPage) => {
		expect(flat(read("pro/LICENSE"))).toMatch(inFile);
		expect(flat(license)).toMatch(onPage);
	});

	it("links the place to subscribe once, on the overview alone", () => {
		const links = all.flatMap(({ path, text }) =>
			(text.match(/https?:\/\/buy\.polar\.sh[^)\s]*/g) ?? []).map((url) => ({ path, url })),
		);
		expect(links).toEqual([{ path: "05.pro/00.index.md", url: CHECKOUT }]);
	});

	it("states no price", () => {
		const priced = pro.filter(({ path, text }) =>
			// The Data Table's example rows hold amounts in dollars.
			(path.startsWith("05.pro/")
				? /[€£$]\s?\d|\d\s?(?:EUR|USD)\b/
				: /[€£]\s?\d|\d\s?(?:EUR|USD)\b/
			).test(text),
		);
		expect(priced.map(({ path }) => path)).toEqual([]);
	});
});

describe("the Data Table's pages", () => {
	it("import from Pro's package only what it exports, in every framework", () => {
		const headless = page("03.components/59.data-table/2.headless.md");
		const imports = [...headless.matchAll(/import \{ (\w+) \} from "@inkline-pro\/(\w+)";/g)];
		expect(imports.map(([, , framework]) => framework)).toEqual(FRAMEWORKS);
		for (const [, name, framework] of imports) {
			expect(read(`pro/components/dist/${framework}/index.ts`), framework).toMatch(
				new RegExp(`\\b${name}\\b`),
			);
		}
	});

	it("say that Astro's has no working controls", () => {
		for (const { path, text } of load("03.components/*.data-table/*.md")) {
			expect(flat(text), path).toMatch(/no working\s+controls/);
		}
	});

	it("carry the Pro badge in the sidebar", () => {
		expect(read(`${DOCS}/03.components/59.data-table/.navigation.yml`)).toMatch(/^badge: Pro$/m);
	});

	// A static build holds no menu, since it renders when it opens. So this holds the menu to the
	// sidebar's list, and `site.build.test.ts` holds that list to the badge.
	it("carry the Pro badge in the header's menu, which phones get", () => {
		for (const name of ["app/AppHeaderBody.vue", "docs/DocsAsideLeftBody.vue"]) {
			const source = read(`apps/docs/app/components/${name}`);
			const [script, template] = source.replaceAll(/<!--[\s\S]*?-->/g, "").split(/^<template>$/m);
			expect(script, name).toMatch(/^const \{ sidebarNavigation \} = useSubNavigation\(\);$/m);
			expect(script, name).toMatch(
				/^const navigation = computed\(\(\) => sortNavigation\(sidebarNavigation\.value\)\);$/m,
			);
			expect(template, name).toContain("<DocsSidebarNavigation :navigation />");
		}
	});
});

// The docs embed Pro's examples from `pro/` in each framework's preview site.
describe("the previews of Pro's examples", () => {
	const scripts = (path: string) =>
		(JSON.parse(read(path)) as { scripts: Record<string, string> }).scripts;

	it("build into pro/ of each framework's site", () => {
		const built = Object.entries(scripts("pro/components/package.json")).filter(([name]) =>
			name.startsWith("preview:build:"),
		);
		expect(Object.fromEntries(built)).toEqual(
			Object.fromEntries(
				FRAMEWORKS.map((framework) => [
					`preview:build:${framework}`,
					`unframework preview build --target ${framework} --out ../../ui/components/preview-${framework}/pro`,
				]),
			),
		);
	});

	// Building a framework's site empties its folder, and the full preview copies the seven sites.
	it("build after the free ones and the full preview", () => {
		expect(scripts("ui/components/package.json")["preview:build"]).toMatch(
			/"\/\^preview:build:\/" && pnpm run preview:combine && pnpm --filter @inkline-pro\/components run preview:build$/,
		);
	});
});

describe("the README", () => {
	it("says that pro/ has a license of its own, and links it", () => {
		expect(flat(read("README.md"))).toMatch(
			/\[`pro\/`\]\(\.\/pro\) folder has \[a license of its own\]\(\.\/pro\/LICENSE\)/,
		);
	});
});
