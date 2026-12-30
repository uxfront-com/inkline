import { globSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { LANDING_FRAMEWORKS } from "../app/data/frameworks.ts";
import { MOVED_PAGES } from "../app/data/moved-pages.ts";
import {
	OLD_PAGES,
	OLD_PAGES_WITHOUT_REDIRECT,
	OLD_SECTIONS,
	oldSiteRules,
} from "../app/data/old-site.ts";

const content = fileURLToPath(new URL("../content/docs", import.meta.url));

/** Every docs page's path without a framework, like `/components/button`. */
const pages = new Set(
	globSync("**/*.md", { cwd: content }).map((file) =>
		`/${file.replaceAll("\\", "/")}`.replaceAll(/\/\d+\./g, "/").replace(/(?:\/index)?\.md$/, ""),
	),
);

const FIRST_FRAMEWORK = LANDING_FRAMEWORKS[0]!.value;

// https://developers.cloudflare.com/workers/static-assets/redirects/
const MAX_EXACT_RULES = 2000;
const MAX_PATTERN_RULES = 100;

describe("the old site's URLs", () => {
	it("redirects /docs to the first framework's introduction", () => {
		expect(OLD_PAGES["/docs"]).toBe(`/docs/${FIRST_FRAMEWORK}/getting-started`);
	});

	it.each(
		[...Object.entries(OLD_PAGES), ...Object.entries(OLD_SECTIONS)].filter(
			([from]) => from !== "/docs",
		),
	)("sends %s to a Vue docs page that exists: %s", (_from, to) => {
		expect(to).toMatch(/^\/docs\/vue\//);
		expect(pages).toContain(to.slice("/docs/vue".length));
	});

	it("lists each old path once, in order, with no trailing slash", () => {
		for (const paths of [
			Object.keys(OLD_PAGES),
			OLD_PAGES_WITHOUT_REDIRECT,
			Object.keys(OLD_SECTIONS),
		]) {
			expect(paths).toEqual([...paths].sort());
			for (const path of paths) {
				expect(path).toMatch(/^(?:\/[a-z0-9-]+)+$/);
			}
		}
	});

	// Cloudflare follows a redirect even where a page exists.
	it("covers no page of this site", () => {
		const own = LANDING_FRAMEWORKS.flatMap(({ value }) => [`/${value}`, `/docs/${value}`]);
		for (const from of [...Object.keys(OLD_PAGES), ...Object.keys(OLD_SECTIONS)]) {
			expect(own.filter((path) => from === path || from.startsWith(`${path}/`))).toEqual([]);
		}
	});

	it("makes a 301 rule for each page, with and without a trailing slash", () => {
		const rules = oldSiteRules();
		for (const [from, to] of Object.entries(OLD_PAGES)) {
			expect(rules[from]).toEqual({ redirect: { to, statusCode: 301 } });
			expect(rules[`${from}/`]).toEqual({ redirect: { to, statusCode: 301 } });
		}
	});

	it("makes a 301 pattern rule for each section", () => {
		const rules = oldSiteRules();
		for (const [section, to] of Object.entries(OLD_SECTIONS)) {
			expect(rules[`${section}/**`]).toEqual({ redirect: { to, statusCode: 301 } });
		}
	});

	it("makes no rule for the pages without a redirect", () => {
		const rules = oldSiteRules();
		for (const path of OLD_PAGES_WITHOUT_REDIRECT) {
			expect(rules[path]).toBeUndefined();
			expect(rules[`${path}/`]).toBeUndefined();
		}
	});

	// For each page that redirects, Nuxt adds a rule for its `_payload.json` too.
	it("stays within Cloudflare's limits, with the moved pages' rules", () => {
		const patterns = Object.keys(oldSiteRules()).filter((path) => path.includes("*"));
		const oldPages = Object.keys(OLD_PAGES).length;
		const movedPages = Object.keys(MOVED_PAGES).length * LANDING_FRAMEWORKS.length;
		expect(oldPages * 3 + movedPages * 2).toBeLessThanOrEqual(MAX_EXACT_RULES);
		expect(patterns.length).toBeLessThanOrEqual(MAX_PATTERN_RULES);
	});
});
