import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { freeProblems, licenseProblems } from "./boundary.ts";

interface Manifest {
	name?: string;
	license?: string | undefined;
	private?: boolean | undefined;
	dependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
}

const REPO_ROOT = resolve(import.meta.dirname, "../../..");
const LICENSE = readFileSync(join(REPO_ROOT, "pro/LICENSE"), "utf8");
const REACT = JSON.parse(
	readFileSync(join(REPO_ROOT, "ui/react/package.json"), "utf8"),
) as Manifest;

let root: string;

function write(path: string, content: string | Manifest): void {
	const file = join(root, path);
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, typeof content === "string" ? content : JSON.stringify(content, null, "\t"));
}

/** A package in `pro/` with nothing wrong, but for what `manifest` changes. */
function writeProPackage(manifest: Manifest = {}): void {
	write("pro/react/LICENSE", LICENSE);
	write("pro/react/package.json", {
		name: "@inkline-pro/react",
		license: "SEE LICENSE IN LICENSE",
		private: true,
		...manifest,
	});
}

// A repository with a copy of the free React package, and `pro/` beside it.
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), "inkline-license-"));
	execFileSync("git", ["init", "--quiet"], { cwd: root });
	for (const file of ["package.json", "src", "vite.config.ts", "tsconfig.json"]) {
		cpSync(join(REPO_ROOT, "ui/react", file), join(root, "ui/react", file), { recursive: true });
	}
	write("pro/LICENSE", LICENSE);
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("this repository", () => {
	it("keeps the free code apart from pro/", () => {
		expect(freeProblems(REPO_ROOT)).toEqual([]);
	});

	it("has the license of pro/ on each package there", () => {
		expect(licenseProblems(REPO_ROOT)).toEqual([]);
	});
});

describe("freeProblems", () => {
	it("passes a copy of the free package", () => {
		expect(freeProblems(root)).toEqual([]);
	});

	it.each([
		["an import", "ui/react/src/a.ts", '\nimport { viewOf } from "@inkline-pro/react";', 2],
		["a type's import", "ui/react/src/a.ts", 'type A = import("@inkline-pro/react").A;', 1],
		["a relative path", "ui/react/src/a.ts", 'export * from "../../../pro/react/src/index.ts";', 1],
		["a path in a setting", "ui/react/tsconfig.json", '{ "include": ["../../pro/react/src"] }', 1],
		["a stylesheet's import", "ui/react/src/a.css", '@import "@inkline-pro/react/style.css";', 1],
		["a component", "apps/docs/app/A.vue", '<script>import "@inkline-pro/vue";</script>', 1],
		[
			"an import after an apostrophe",
			"ui/vue/src/a.ts",
			`/* don't */ import '@inkline-pro/vue';`,
			1,
		],
		["a template string's import", "ui/react/src/a.ts", "await import(`@inkline-pro/react`);", 1],
		[
			"a template string's path",
			"ui/react/src/a.ts",
			"\nawait import(`../../../pro/react/src/${name}.ts`);",
			2,
		],
		[
			"a stylesheet's address with no quotes",
			"ui/react/src/a.css",
			"@import url(../../../pro/react/src/a.css);",
			1,
		],
		[
			"an address in capitals",
			"ui/react/src/a.css",
			"a {\n\tbackground: URL(../../../pro/a.svg);\n}",
			2,
		],
		["an import's address in mixed case", "ui/react/src/a.css", "@import Url(@inkline-pro/a);", 1],
		[
			"an address with no quotes after a space",
			"apps/docs/app/A.vue",
			"<style>a { background: url( ../../../pro/a.svg ); }</style>",
			1,
		],
		["the command's import", "tooling/cli/src/a.ts", 'await import("@inkline-pro/vue");', 1],
		["the command's path", "tooling/cli/src/a.ts", 'import "../../../pro/vue/src/index.ts";', 1],
	])("reports %s", (_name, file, content, line) => {
		write(file, content);
		expect(freeProblems(root)).toEqual([expect.stringContaining(`${file}:${line} uses `)]);
	});

	it.each([
		["dependencies", { "@inkline-pro/react": "1.0.0" }],
		["devDependencies", { "@inkline-pro/react": "workspace:*" }],
		["peerDependencies", { "@inkline-pro/react": "^1.0.0" }],
		["dependencies", { pro: "npm:@inkline-pro/react@1.0.0" }],
		["dependencies", { pro: "file:../../pro/react" }],
	])("reports a manifest's %s with %j", (field, entries) => {
		write("ui/react/package.json", { ...REACT, [field]: entries });
		expect(freeProblems(root)).toEqual([expect.stringContaining("ui/react/package.json:")]);
	});

	it("reports a dependency in tooling/ and at the root", () => {
		write("tooling/some-check/package.json", { dependencies: { "@inkline-pro/react": "1.0.0" } });
		write("package.json", { devDependencies: { "@inkline-pro/react": "workspace:*" } });
		expect(freeProblems(root)).toHaveLength(2);
	});

	it("passes a template string and an address that stay in the free code", () => {
		write("ui/react/src/a.ts", "await import(`./${name}.ts`); await import(`../b.ts`);");
		write(
			"ui/react/src/a.css",
			"a { background: url(../a.svg); } b { background: url(pro/a.svg); } c { background: URL(../b.svg); }",
		);
		expect(freeProblems(root)).toEqual([]);
	});

	it("lets the checks in tooling/ name Pro, and the command print its name", () => {
		write("tooling/some-check/src/a.ts", 'const app = `import "@inkline-pro/react"`;');
		write("tooling/cli/src/a.ts", 'const SCOPE = "@inkline-pro"; const A = "@inkline-pro/vue";');
		expect(freeProblems(root)).toEqual([]);
	});

	it("lets the code of pro/ use its own packages", () => {
		write("pro/react/src/a.ts", 'import "@inkline-pro/react"; import "../../components/a.ts";');
		expect(freeProblems(root)).toEqual([]);
	});

	it("skips a generated file, which Git ignores", () => {
		write(".gitignore", "dist\n");
		write("ui/react/dist/a.mjs", 'import "@inkline-pro/react";');
		expect(freeProblems(root)).toEqual([]);
	});
});

describe("licenseProblems", () => {
	it("passes a private package with the license", () => {
		writeProPackage();
		expect(licenseProblems(root)).toEqual([]);
	});

	it("reports a package with no copy of the license", () => {
		writeProPackage();
		rmSync(join(root, "pro/react/LICENSE"));
		expect(licenseProblems(root)).toEqual([expect.stringContaining("pro/react has no LICENSE")]);
	});

	it("reports a copy that differs", () => {
		writeProPackage();
		write("pro/react/LICENSE", `${LICENSE}\n`);
		expect(licenseProblems(root)).toEqual([expect.stringContaining("isn't the same as")]);
	});

	it.each([["MIT"], [undefined]])("reports the license field %s", (license) => {
		writeProPackage({ license });
		expect(licenseProblems(root)).toEqual([expect.stringContaining("SEE LICENSE IN LICENSE")]);
	});

	it.each([[false], [undefined]])("reports private: %s with the placeholder", (isPrivate) => {
		writeProPackage({ private: isPrivate });
		write("pro/LICENSE", "Inkline Pro License: placeholder\n");
		write("pro/react/LICENSE", "Inkline Pro License: placeholder\n");
		expect(licenseProblems(root)).toEqual([expect.stringContaining('needs "private": true')]);
	});

	it("lets a package be published once the real license is there", () => {
		writeProPackage({ private: undefined });
		write("pro/LICENSE", "Inkline Pro License\n");
		write("pro/react/LICENSE", "Inkline Pro License\n");
		expect(licenseProblems(root)).toEqual([]);
	});
});
