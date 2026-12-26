import { execFileSync } from "node:child_process";
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createOptimizer } from "@qwik.dev/core/optimizer";
import type { TransformModule, TransformModulesOptions } from "@qwik.dev/core/optimizer";
import { expect, it } from "vitest";

// An app's Qwik optimizer splits the package's build into small modules, which import what they share
// under the name `_auto_<name>`. It can move a function that reads a module's constant next to a local
// with the constant's name. Then it renames the import but not what the function reads, and the app
// throws `<name> is not defined`. `resume.test.ts` runs the build without an app's optimizer, so it can't
// see that. This test runs the optimizer with an app's settings, and looks for the names it lost.
const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const OXLINT = fileURLToPath(new URL("../../../node_modules/.bin/oxlint", import.meta.url));
/** It knows only the language's globals, since a lost name can also be one of the browser's, like `open`. */
const LINT_CONFIG = {
	plugins: [],
	categories: { correctness: "off" },
	env: { builtin: true },
	// A warning, since oxlint exits with 1 on an error, and the browser's globals are always there.
	rules: { "no-undef": "warn" },
};

// The optimizer reads the whole package for each case, which can take longer than Vitest's 5 seconds
// while the machine is busy.
const TIMEOUT = 60_000;

type AppBuild = Required<Pick<TransformModulesOptions, "entryStrategy" | "mode" | "isServer">>;

interface LintReport {
	number_of_files: number;
	diagnostics: Array<{ message: string; filename: string }>;
}

/** The modules an app's build makes of the package. */
async function appModules(build: AppBuild): Promise<Array<TransformModule>> {
	const optimizer = await createOptimizer();
	const { modules, diagnostics } = await optimizer.transformModules({
		...build,
		srcDir: DIST,
		input: globSync(["*.qwik.mjs", "build/*.qwik.mjs"], { cwd: DIST }).map((path) => ({
			path,
			code: readFileSync(join(DIST, path), "utf8"),
		})),
		minify: "simplify",
		transpileTs: true,
		transpileJsx: true,
		explicitExtensions: true,
		preserveFilenames: true,
	});
	expect(diagnostics).toEqual([]);
	return modules;
}

/** Each name that a module uses and doesn't declare, and the module's path. */
function undeclaredNames(
	modules: Array<TransformModule>,
): Array<{ name: string | undefined; path: string }> {
	const dir = mkdtempSync(join(tmpdir(), "inkline-qwik-optimizer-"));
	try {
		for (const { path, code } of modules) {
			mkdirSync(dirname(join(dir, path)), { recursive: true });
			writeFileSync(join(dir, path), code);
		}
		writeFileSync(join(dir, "oxlint.json"), JSON.stringify(LINT_CONFIG));
		const output = execFileSync(OXLINT, ["-c", "oxlint.json", "--format", "json", "."], {
			cwd: dir,
			encoding: "utf8",
		});
		const report = JSON.parse(output) as LintReport;
		expect(report.number_of_files).toBe(modules.length);
		return report.diagnostics.map(({ message, filename }) => ({
			name: /^'(.+)' is not defined\.$/.exec(message)?.[1],
			path: filename,
		}));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

it.each<[string, AppBuild]>([
	["a production build", { entryStrategy: { type: "smart" }, mode: "prod", isServer: false }],
	["a dev server", { entryStrategy: { type: "segment" }, mode: "dev", isServer: false }],
	["a server render", { entryStrategy: { type: "hoist" }, mode: "prod", isServer: true }],
])("loses no name of a component in %s of an app", { timeout: TIMEOUT }, async (_, build) => {
	const modules = await appModules(build);
	const shared = new Set(
		modules.flatMap(({ code }) =>
			Array.from(code.matchAll(/\b_auto_([\w$]+)/g), ([, name]) => name),
		),
	);
	// With neither of these, Qwik or oxlint has changed what it writes, and the test would see nothing.
	expect(shared.size, "names shared as `_auto_<name>`").toBeGreaterThan(0);
	const undeclared = undeclaredNames(modules);
	expect(undeclared.filter(({ name }) => name === undefined)).toEqual([]);

	const lost = undeclared
		.filter(({ name }) => shared.has(name))
		// A module's path is `<file>.qwik.mjs_<component>_<what's in it>_<hash>.js`.
		.map(({ name, path }) => `${name} in ${path.replace(/^.*\.qwik\.mjs_([^_]+)_.*$/, "$1")}`);
	expect([...new Set(lost)]).toEqual([]);
});
