import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { proProblems } from "./pro.ts";

const LICENSE = "The license.\n";
const MANIFEST = {
	license: "SEE LICENSE IN LICENSE",
	exports: { ".": "./dist/index.js", "./package.json": "./package.json" },
};
let root: string;

/** The problems of a sound tarball with these files put in or over its own. */
function problemsWith(files: Record<string, string> = {}): Array<string> {
	const all = {
		LICENSE,
		"package.json": JSON.stringify(MANIFEST),
		"dist/index.js": `import { ITableBase } from "@inkline/react";\nexport { IGridBase, IGridBaseCell, sum };`,
		...files,
	};
	for (const [file, content] of Object.entries(all)) {
		mkdirSync(dirname(join(root, file)), { recursive: true });
		writeFileSync(join(root, file), content);
	}
	return proProblems(root, LICENSE);
}
const manifest = (changes: { license?: string | undefined; exports?: Record<string, string> }) => ({
	"package.json": JSON.stringify({ ...MANIFEST, ...changes }),
});

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), "pro-tarball-"));
});
afterEach(() => rmSync(root, { recursive: true }));

describe("proProblems()", () => {
	it("passes a tarball with the behavior alone", () => {
		expect(problemsWith()).toEqual([]);
	});

	it("reports another license's text", () => {
		expect(problemsWith({ LICENSE: "MIT" })).toEqual(["LICENSE isn't the text of pro/LICENSE"]);
	});

	it("reports a tarball with no license", () => {
		problemsWith();
		rmSync(join(root, "LICENSE"));
		expect(proProblems(root, LICENSE)).toEqual(["LICENSE isn't the text of pro/LICENSE"]);
	});

	it.each(["MIT", undefined])("reports %s as the manifest's license", (license) => {
		expect(problemsWith(manifest({ license }))).toEqual([
			`license is ${JSON.stringify(license)}, not "SEE LICENSE IN LICENSE"`,
		]);
	});

	it.each(["./styled", "./css", "./registry/*"])("reports the export %s", (key) => {
		const exports = { ...MANIFEST.exports, [key]: "./dist/index.js" };
		expect(problemsWith(manifest({ exports }))).toEqual([
			`exports has ., ./package.json, ${key}, not ., ./package.json`,
		]);
	});

	it.each([
		["an entry", "dist/index.d.mts", "export { IGridBase, IGrid };"],
		["a file no entry reaches", "dist/chunk.js", "function IGrid() {}"],
		["a source map", "dist/index.js.map", `{"sourcesContent":["function IGrid() {}"]}`],
	])("reports a styled component in %s", (_, file, content) => {
		expect(problemsWith({ [file]: content })).toEqual([
			`${file} names IGrid, and a component with no look has \`Base\` in its name`,
		]);
	});

	it.each([
		["dist/IGridBase.styleframe.ts", ""],
		["dist/recipes.ts", ""],
		["dist/grid.js", `import { gridRecipe } from "virtual:styleframe";`],
		["dist/grid.js", `import { createRecipe } from "@styleframe/runtime";`],
	])("reports a recipe in %s", (file, content) => {
		expect(problemsWith({ [file]: content })).toEqual([`${file} holds a recipe`]);
	});

	it("reports a stylesheet", () => {
		expect(problemsWith({ "dist/index.css": ".grid {}" })).toEqual([
			"dist/index.css is a stylesheet",
		]);
	});

	it("reports a file in a folder of looks, whatever it names", () => {
		expect(problemsWith({ "dist/components/grid/styled/Grid.astro": "<table></table>" })).toEqual([
			"dist/components/grid/styled/Grid.astro is in a folder of looks",
		]);
	});

	it.each([
		["dist/Grid.astro", "<table></table>\n<style>\n\ttable { color: red; }\n</style>"],
		["dist/Grid.vue", '<template><table /></template><style scoped lang="scss"></style>'],
	])("reports a style block in %s", (file, content) => {
		expect(problemsWith({ [file]: content })).toEqual([`${file} holds a style block`]);
	});

	it.each([
		["an item", "dist/registry/grid.json", `{ "name": "grid", "type": "registry:item" }`],
		[
			"an item inside another file",
			"dist/items.js",
			String.raw`export default "{\"type\":\"registry:file\"}";`,
		],
		["an index", "dist/index.json", `{ "$schema": "https://ui.shadcn.com/schema/registry.json" }`],
	])("reports %s of the registry", (_, file, content) => {
		expect(problemsWith({ [file]: content })).toEqual([`${file} holds a registry item`]);
	});
});
