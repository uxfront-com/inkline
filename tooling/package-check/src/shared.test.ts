import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { drawingProblems } from "./shared.ts";

const EXPORTS = {
	"./drawings.css": "./drawings/drawings.css",
	"./drawings/*.svg": "./drawings/*.svg",
};

let dir: string;
let source: string;
beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), "inkline-shared-"));
	source = join(dir, "source");
	mkdirSync(source);
	writeFileSync(join(source, "button.svg"), "<svg />");
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

/** A project with a package that holds these files. */
function install(exports: Record<string, string>, files: Array<string>): string {
	const root = join(dir, "project/node_modules/@inkline/shared");
	mkdirSync(join(root, "drawings"), { recursive: true });
	writeFileSync(join(root, "package.json"), JSON.stringify({ name: "@inkline/shared", exports }));
	for (const file of files) {
		writeFileSync(join(root, "drawings", file), "");
	}
	return join(dir, "project");
}

describe("drawingProblems", () => {
	it("passes a package that holds every drawing and the stylesheet", () => {
		const project = install(EXPORTS, ["button.svg", "drawings.css"]);
		expect(drawingProblems(project, source)).toEqual([]);
	});

	it("names each file the package left out", () => {
		expect(drawingProblems(install(EXPORTS, []), source)).toEqual([
			expect.stringMatching(/^@inkline\/shared\/drawings\.css: Cannot find module/),
			expect.stringMatching(/^@inkline\/shared\/drawings\/button\.svg: Cannot find module/),
		]);
	});

	it("names each entry point the package doesn't export", () => {
		const project = install({}, ["button.svg", "drawings.css"]);
		expect(drawingProblems(project, source)).toEqual([
			expect.stringContaining("@inkline/shared/drawings.css"),
			expect.stringContaining("@inkline/shared/drawings/button.svg"),
		]);
	});

	it("fails on a folder with no drawing", () => {
		rmSync(join(source, "button.svg"));
		expect(drawingProblems(install(EXPORTS, []), source)).toEqual([`${source} holds no drawing`]);
	});
});
