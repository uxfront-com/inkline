/**
 * `pnpm run test:packages [framework...]`: packs each `@inkline/<framework>` package and checks it the
 * way a project that installs it sees it. Run `pnpm run build` first. With no framework named, it
 * checks every `ui/<framework>` that has a `test/api.json`. Each package goes through three stages:
 *
 * 1. **Manifest.** `exports` holds `.`, `./styled`, `./css` and `./registry/*`, and no `./headless`.
 *    Every name `api.json` lists for `.` is a base component or its slot's directive, and none for
 *    `./styled` is. Under every condition
 *    set in `exports.ts`, `.`'s import graph reaches no stylesheet, no `virtual:` module and no
 *    `@styleframe/*` package, and only bare imports the manifest lists. No declaration file names a
 *    `virtual:` module or a path outside the package. Where the framework's runtime has a server and
 *    a client build, each entry resolves to the runtime's side under every condition set.
 * 2. **Types.** The tarball and its peers, at the `catalog:` versions, go into a fresh project
 *    outside the workspace, installed by pnpm with the workspace's supply-chain guard. A file
 *    generated from `api.json` imports every name from `.` and `./styled`, and fails to type-check
 *    when one is `any`. The fixture (`fixtures.ts`) adds the framework's own check.
 * 3. **Server.** The project renders a base and a styled Button on a server, and each render holds a
 *    `<button`.
 *
 * It exits with 1 when any stage fails, and prints what failed.
 */
import { execFileSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, relative, resolve } from "node:path";

import { parse } from "yaml";

import type { Exports } from "./exports.ts";
import { CONDITION_SETS, resolveExport, side } from "./exports.ts";
import { fixture } from "./fixtures.ts";

const ROOT = resolve(import.meta.dirname, "../../..");
/**
 * The environment the fresh projects run in: without the workspace's folders a workspace script adds
 * to `PATH`, like its `node_modules/.bin`, so a command resolves only from the project it runs in.
 */
const ENV = {
	...process.env,
	PATH: (process.env.PATH ?? "")
		.split(delimiter)
		.filter((dir) => dir !== "" && relative(ROOT, resolve(dir)).startsWith(".."))
		.join(delimiter),
};
const ENTRIES = [".", "./styled"];
const EXPECTED_EXPORTS = [".", "./styled", "./css", "./registry/*", "./package.json"];
/** The name of a base component, like `IButtonBase`, or of its slot directive, like `IButtonBaseLeading`. */
const BASE_NAME = /Base(?=[A-Z]|$)/;
/** The framework runtimes that ship a server and a client build, and the entry that tells them apart. */
const RUNTIMES: Record<string, { name: string; subpath: string }> = {
	svelte: { name: "svelte", subpath: "." },
	solid: { name: "solid-js", subpath: "./web" },
};
/** How long one command, like an install or a build, may take before it counts as failed. */
const COMMAND_TIMEOUT = 5 * 60 * 1000;
/** Static and side-effect imports, `export … from`, and dynamic `import()`. */
const SPECIFIER = /(?:\b(?:import|export)\s[^"'`;]*?\bfrom|\bimport\s*\(?)\s*["']([^"']+)["']/g;
/** The extensions a built entry's relative import may leave out, in Vite's order. */
const EXTENSIONS = ["", ".mjs", ".js", ".ts"];

interface Workspace {
	catalog: Record<string, string>;
	catalogs: { ts6: { typescript: string } };
	minimumReleaseAgeExclude: Array<string>;
	allowBuilds: Record<string, boolean>;
}

interface ApiReport {
	entries: Record<string, Array<string>>;
}

interface Manifest {
	name: string;
	exports?: Record<string, Exports>;
	dependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
}

const workspace = parse(readFileSync(join(ROOT, "pnpm-workspace.yaml"), "utf8")) as Workspace;
const { packageManager } = readJson<{ packageManager: string }>(join(ROOT, "package.json"));

const available = readdirSync(join(ROOT, "ui")).filter((dir) =>
	existsSync(join(ROOT, "ui", dir, "test/api.json")),
);
const requested = process.argv.slice(2);
for (const framework of requested) {
	if (!available.includes(framework)) {
		throw new Error(`no ui/${framework}/test/api.json: pick from ${available.join(", ")}`);
	}
}

const failures: Array<string> = [];
const work = mkdtempSync(join(tmpdir(), "inkline-package-check-"));
try {
	for (const framework of requested.length > 0 ? requested : available) {
		const problems = checkPackage(framework, join(work, framework));
		console.log(`${problems.length === 0 ? "pass" : "FAIL"} @inkline/${framework}`);
		for (const problem of problems) {
			console.log(`  - ${problem}`);
		}
		failures.push(...problems.map((problem) => `@inkline/${framework}: ${problem}`));
	}
} finally {
	rmSync(work, { recursive: true, force: true });
}
if (failures.length > 0) {
	console.error(`\n${failures.length} problem(s) in the packed packages`);
	process.exit(1);
}

function checkPackage(framework: string, dir: string): Array<string> {
	const packageDir = join(ROOT, "ui", framework);
	const project = join(dir, "project");
	const extracted = join(dir, "package");
	mkdirSync(project, { recursive: true });

	const packOutput = run("pnpm", ["pack", "--json", "--pack-destination", dir], packageDir);
	const tarball = resolve(dir, (JSON.parse(packOutput) as { filename: string }).filename);
	mkdirSync(extracted);
	run("tar", ["-xzf", tarball, "-C", extracted, "--strip-components=1"], dir);
	const manifest = readJson<Manifest>(join(extracted, "package.json"));

	const problems = checkManifest(framework, manifest, extracted);

	const setup = fixture(framework, manifest.name);
	writeProject(project, manifest.name, tarball, setup);
	const install = attempt("pnpm", ["install"], project);
	if (install) {
		return [...problems, `install: ${install}`];
	}
	const runtime = RUNTIMES[framework];
	if (runtime) {
		problems.push(...checkSides(manifest, runtime, project));
	}
	for (const command of setup.types) {
		const failure = attempt("pnpm", ["exec", ...command], project);
		if (failure) {
			problems.push(`types (${command.join(" ")}): ${failure}`);
		}
	}
	problems.push(...checkServer(setup, project));
	return problems;
}

// ---------------------------------------------------------------------------------------------------
// Manifest

function checkManifest(framework: string, manifest: Manifest, extracted: string): Array<string> {
	const problems: Array<string> = [];
	const keys = Object.keys(manifest.exports ?? {});
	if (keys.join() !== EXPECTED_EXPORTS.join()) {
		problems.push(`exports has ${keys.join(", ")}, not ${EXPECTED_EXPORTS.join(", ")}`);
	}

	const report = readJson<ApiReport>(join(ROOT, "ui", framework, "test/api.json"));
	const styledInBase = (report.entries["."] ?? []).filter((name) => !BASE_NAME.test(name));
	const baseInStyled = (report.entries["./styled"] ?? []).filter((name) => BASE_NAME.test(name));
	if (styledInBase.length > 0 || baseInStyled.length > 0) {
		problems.push(
			`api.json lists ${[...styledInBase, ...baseInStyled].join(", ")} in the wrong entry`,
		);
	}

	const listed = new Set([
		...Object.keys(manifest.dependencies ?? {}),
		...Object.keys(manifest.peerDependencies ?? {}),
	]);
	const starts = new Set(
		Object.values(CONDITION_SETS)
			.map((conditions) => resolveExport(manifest.exports, ".", conditions))
			.filter((target): target is string => target !== undefined)
			.map((target) => join(extracted, target)),
	);
	for (const problem of baseGraphProblems([...starts], extracted, listed)) {
		problems.push(`".": ${problem}`);
	}
	problems.push(...declarationProblems(extracted));
	return problems;
}

/** What `.`'s import graph reaches that a base entry mustn't. */
function baseGraphProblems(
	starts: Array<string>,
	root: string,
	listed: Set<string>,
): Array<string> {
	const problems = new Set<string>();
	const seen = new Set<string>();
	const queue = [...starts];
	for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
		if (seen.has(file)) {
			continue;
		}
		seen.add(file);
		if (!existsSync(file)) {
			problems.add(`${relative(root, file)} doesn't exist`);
			continue;
		}
		for (const [, specifier = ""] of readFileSync(file, "utf8").matchAll(SPECIFIER)) {
			const where = `${relative(root, file)} imports "${specifier}"`;
			if (specifier.endsWith(".css") || specifier.startsWith("virtual:")) {
				problems.add(where);
			} else if (specifier.startsWith(".")) {
				const target = resolveRelative(resolve(dirname(file), specifier));
				if (!target || relative(root, target).startsWith("..")) {
					problems.add(`${where}, which isn't in the package`);
				} else {
					queue.push(target);
				}
			} else {
				const name = packageName(specifier);
				if (name.startsWith("@styleframe/")) {
					problems.add(where);
				} else if (!listed.has(name)) {
					problems.add(`${where}, which isn't in dependencies or peerDependencies`);
				}
			}
		}
	}
	return [...problems];
}

/** Declaration files that name a `virtual:` module or a path outside the package. */
function declarationProblems(root: string): Array<string> {
	const problems: Array<string> = [];
	const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((file) =>
		/\.d\.m?ts$/.test(file),
	);
	if (files.length === 0) {
		problems.push("the tarball holds no declaration file");
	}
	for (const file of files) {
		const path = join(root, file);
		const source = readFileSync(path, "utf8");
		const imports = [
			...source.matchAll(SPECIFIER),
			...source.matchAll(/\bimport\(\s*["']([^"']+)["']/g),
		];
		for (const [, specifier = ""] of imports) {
			if (specifier.startsWith("virtual:")) {
				problems.push(`${file} names "${specifier}"`);
			} else if (specifier.startsWith(".")) {
				const target = resolveDeclaration(resolve(dirname(path), specifier));
				if (!target || relative(root, target).startsWith("..")) {
					problems.push(`${file} names "${specifier}", which isn't in the package`);
				}
			}
		}
	}
	return problems;
}

function resolveRelative(path: string): string | undefined {
	return EXTENSIONS.map((extension) => path + extension).find(isFile);
}

/** The declaration a relative specifier in a declaration file resolves to, as TypeScript looks it up. */
function resolveDeclaration(path: string): string | undefined {
	const stem = path.replace(/\.(m?)[jt]s$/, "");
	return [
		path,
		`${stem}.d.ts`,
		`${stem}.d.mts`,
		`${path}.d.ts`,
		`${path}.d.mts`,
		join(path, "index.d.ts"),
	].find(isFile);
}

function isFile(path: string): boolean {
	return existsSync(path) && statSync(path).isFile();
}

function packageName(specifier: string): string {
	const parts = specifier.split("/");
	return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? specifier);
}

/** Each entry resolves to the side the framework's runtime resolves to, under every condition set. */
function checkSides(
	manifest: Manifest,
	runtime: { name: string; subpath: string },
	project: string,
): Array<string> {
	const runtimeManifest = readJson<Manifest>(
		join(project, "node_modules", runtime.name, "package.json"),
	);
	const problems: Array<string> = [];
	for (const [set, conditions] of Object.entries(CONDITION_SETS)) {
		const expected = resolveExport(runtimeManifest.exports, runtime.subpath, conditions);
		for (const entry of ENTRIES) {
			const actual = resolveExport(manifest.exports, entry, conditions);
			if (!expected || !actual || side(expected) !== side(actual)) {
				problems.push(
					`"${entry}" under ${set}: ${actual ?? "nothing"} (${actual ? side(actual) : "-"}), but ${runtime.name} resolves ${expected ?? "nothing"} (${expected ? side(expected) : "-"})`,
				);
			}
		}
	}
	return problems;
}

// ---------------------------------------------------------------------------------------------------
// The fresh project

function writeProject(
	project: string,
	pkg: string,
	tarball: string,
	setup: ReturnType<typeof fixture>,
): void {
	const report = readJson<ApiReport>(
		join(ROOT, "ui", pkg.replace("@inkline/", ""), "test/api.json"),
	);
	const dependencies: Record<string, string> = { [pkg]: `file:${tarball}` };
	for (const [name, key] of Object.entries(setup.dependencies)) {
		// A dependency under another name than its catalog key is an alias of that package.
		dependencies[name] =
			name === key || key === "ts6" ? catalogVersion(key) : `npm:${key}@${catalogVersion(key)}`;
	}
	const files: Record<string, string> = {
		"package.json": JSON.stringify({
			name: "inkline-package-check",
			private: true,
			type: "module",
			packageManager,
			dependencies,
		}),
		// The workspace's supply-chain guard and build approvals, as the workspace has them.
		"pnpm-workspace.yaml": JSON.stringify({
			minimumReleaseAgeExclude: workspace.minimumReleaseAgeExclude,
			allowBuilds: workspace.allowBuilds,
		}),
		"tsconfig.json": JSON.stringify(
			setup.tsconfig ?? {
				compilerOptions: {
					strict: true,
					skipLibCheck: false,
					target: "es2022",
					lib: ["es2022", "dom", "dom.iterable"],
					module: "preserve",
					moduleResolution: "bundler",
					noEmit: true,
					types: [],
					...setup.compilerOptions,
				},
				include: ["**/*.ts", "**/*.tsx"],
				exclude: ["node_modules", "dist", "out"],
			},
		),
		[setup.checkFile ?? "check.ts"]: checkFile(pkg, report.entries),
		...setup.files,
	};
	for (const [file, content] of Object.entries(files)) {
		mkdirSync(dirname(join(project, file)), { recursive: true });
		writeFileSync(join(project, file), content);
	}
}

/** Imports every name each entry exports, and fails to type-check when one is `any`. */
function checkFile(pkg: string, entries: Record<string, Array<string>>): string {
	// An entry `api.json` doesn't list imports nothing, and the manifest stage reports it.
	const lines = ENTRIES.map(
		(entry) =>
			`import { ${(entries[entry] ?? []).join(", ")} } from "${entry === "." ? pkg : `${pkg}/${entry.slice(2)}`}";`,
	);
	const names = ENTRIES.flatMap((entry) => entries[entry] ?? []);
	return `${lines.join("\n")}

type IsAny<T> = 0 extends 1 & T ? true : false;
type NotAny<T extends false> = T;

export type Checks = [
${names.map((name) => `\tNotAny<IsAny<typeof ${name}>>,`).join("\n")}
];
`;
}

function readJson<T>(path: string): T {
	return JSON.parse(readFileSync(path, "utf8")) as T;
}

function catalogVersion(key: string): string {
	const version = key === "ts6" ? workspace.catalogs.ts6.typescript : workspace.catalog[key];
	if (!version) {
		throw new Error(`pnpm-workspace.yaml has no catalog entry for ${key}`);
	}
	return version;
}

// ---------------------------------------------------------------------------------------------------
// Server

function checkServer(setup: ReturnType<typeof fixture>, project: string): Array<string> {
	let output: string;
	try {
		output = run("pnpm", ["exec", ...setup.server], project);
	} catch (error) {
		return [`server (${setup.server.join(" ")}): ${(error as Error).message}`];
	}
	const renders: Array<string> = setup.serverOutput
		? [readFileSync(join(project, setup.serverOutput), "utf8")]
		: (JSON.parse(output.trim().split("\n").at(-1) ?? "[]") as Array<string>);
	const buttons = renders.join("").match(/<button\b/g)?.length ?? 0;
	return buttons >= 2
		? []
		: [`server: ${buttons} <button> in ${renders.join(" | ").slice(0, 600)}`];
}

// ---------------------------------------------------------------------------------------------------
// Processes

function run(command: string, args: Array<string>, cwd: string): string {
	try {
		return execFileSync(command, args, {
			cwd,
			encoding: "utf8",
			stdio: "pipe",
			env: ENV,
			timeout: COMMAND_TIMEOUT,
		});
	} catch (error) {
		const {
			status,
			stdout = "",
			stderr = "",
		} = error as {
			status?: number;
			stdout?: string;
			stderr?: string;
		};
		const output = `${stdout}\n${stderr}`.trim().slice(-3000);
		throw new Error(
			`\`${command} ${args.join(" ")}\` exited with ${status ?? (error as Error).message}:\n${output}`,
			{ cause: error },
		);
	}
}

/** The failure of a command, or `undefined` when it passes. */
function attempt(command: string, args: Array<string>, cwd: string): string | undefined {
	try {
		run(command, args, cwd);
		return undefined;
	} catch (error) {
		return (error as Error).message;
	}
}
