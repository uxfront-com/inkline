import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { storeMarker, storeProblems } from "./store.ts";

const MARKER = "[toast] no Toaster is in the page";
const STORE = `let toasts = []; export function toast() { console.warn("${MARKER}"); }`;
const exports = {
	".": { worker: "./dist/index.server.js", default: "./dist/index.js" },
	"./styled": { worker: "./dist/styled.server.js", default: "./dist/styled.js" },
};

const roots: Array<string> = [];
afterEach(() => {
	for (const root of roots.splice(0)) {
		rmSync(root, { recursive: true, force: true });
	}
});

/** A package with these files, and the problems its two entries have with the store. */
function problems(files: Record<string, string>): Array<string> {
	const root = mkdtempSync(join(tmpdir(), "inkline-store-"));
	roots.push(root);
	for (const [file, content] of Object.entries(files)) {
		mkdirSync(dirname(join(root, file)), { recursive: true });
		writeFileSync(join(root, file), content);
	}
	return storeProblems(root, { name: "@inkline/x", exports }, MARKER);
}

const server = {
	"dist/index.server.js": 'export * from "./chunk.server.js";',
	"dist/styled.server.js": 'import { IButtonBase } from "./chunk.server.js";',
	"dist/chunk.server.js": STORE,
};

describe("storeProblems", () => {
	it("passes when both entries reach one chunk with the store", () => {
		expect(
			problems({
				...server,
				"dist/index.js": 'export { toast } from "./chunk.js";',
				"dist/styled.js": 'import { subscribe } from "./chunk.js";',
				"dist/chunk.js": STORE,
			}),
		).toEqual([]);
	});

	it("follows the styled entry's import of the package by its own name", () => {
		expect(
			problems({
				...server,
				"dist/index.js": STORE,
				"dist/styled.js": 'import { subscribe } from "@inkline/x";',
			}),
		).toEqual([]);
	});

	it("fails when the styled entry carries a store of its own", () => {
		const found = problems({
			...server,
			"dist/index.js": STORE,
			"dist/styled.js": "let toasts = []; export function subscribe() {}",
		});
		expect(found).toHaveLength(4);
		expect(found[0]).toMatch(/"\.\/styled" doesn't reach toast\(\)'s store in dist\/index\.js/);
	});

	it("fails when two files hold toast()", () => {
		const found = problems({
			...server,
			"dist/index.js": STORE,
			"dist/styled.js": STORE,
		});
		expect(found[0]).toMatch(/toast\(\) is in 2 files .*dist\/index\.js, dist\/styled\.js/);
	});

	it("lets a server build of the styled entry leave the store out", () => {
		expect(
			problems({
				"dist/index.server.js": STORE,
				"dist/styled.server.js": "export const IToaster = () => {};",
				"dist/index.js": STORE,
				"dist/styled.js": 'import "./index.js";',
			}),
		).toEqual([]);
	});
});

describe("storeMarker", () => {
	it("reads toast()'s first warning", () => {
		expect(storeMarker(`if (!toasters) {\n\tconsole.warn(\n\t\t"${MARKER}, so…",\n\t);\n}`)).toBe(
			`${MARKER}, so…`,
		);
	});

	it("throws when toast.ts has no warning", () => {
		expect(() => storeMarker("export function toast() {}")).toThrow(/console\.warn/);
	});
});
