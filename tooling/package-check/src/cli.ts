/**
 * `pnpm run test:packages [framework...]`: packs each `@inkline/<framework>` package and checks it the
 * way a project that installs it sees it. Run `pnpm run build` first. With no framework named, it
 * checks every `ui/<framework>` that has a `test/api.json`. Each package goes through three stages:
 *
 * 1. **Manifest.** `exports` holds `.`, `./styled`, `./css` and `./registry/*`, and no `./headless`.
 *    Every name `api.json` lists for `.` is a base component, its slot's directive or a function it
 *    lists under `functions`, like `toast`, and none for `./styled` is. Under every condition
 *    set in `exports.ts`, `.`'s import graph reaches no stylesheet, no `virtual:` module and no
 *    `@styleframe/*` package, and only bare imports the manifest lists. No declaration file names a
 *    `virtual:` module or a path outside the package, or holds `Omit<any`, which means the build lost
 *    some of a component's props (`declarations.ts`). Where the framework's runtime has a server and
 *    a client build, each entry resolves to the runtime's side under every condition set. Where the
 *    package exports `toast()`, `.` and `./styled` reach one copy of its store (`store.ts`).
 * 2. **Types.** The tarball and its peers, at the `catalog:` versions, go into a fresh project
 *    outside the workspace, installed by pnpm with the workspace's supply-chain guard. The
 *    `@inkline/shared` it depends on is the workspace's too, packed the same way. A file
 *    generated from `api.json` imports every name from `.` and `./styled`, and fails to type-check
 *    when one is `any`. The fixture (`fixtures.ts`) adds the framework's own check.
 * 3. **Server.** The project renders a base and a styled Button on a server, and each render holds a
 *    `<button`. Then, where the package exports `toast()`, it raises a toast with a secret text on the
 *    server and renders the Toaster twice, as two requests: neither holds the text or a toast, and
 *    `toast()` stored nothing, so its handle's ID is empty. On Astro, the two give the same stack.
 *
 * It also installs the packed `@inkline/shared` alone in a fresh project, which has to load each
 * component's drawing and their stylesheet (`shared.ts`).
 *
 * Then it packs each `@inkline-pro/<framework>`, and checks that it holds the behavior of the paid
 * components, under their license, and none of their look (`pro.ts`). `pnpm run test:registry`
 * installs it.
 *
 * It exits with 1 when any stage fails, and prints what failed.
 */
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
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
import { dirname, join, relative, resolve } from "node:path";

import { lostPropsProblems } from "./declarations.ts";
import type { Exports } from "./exports.ts";
import { CONDITION_SETS, resolveExport, side } from "./exports.ts";
import type { Renders } from "./fixtures.ts";
import { fixture } from "./fixtures.ts";
import { proProblems } from "./pro.ts";
import {
	catalogVersion,
	COMMAND_TIMEOUT,
	commandError,
	ENV,
	packageManager,
	readJson,
	ROOT,
	workspace,
} from "./project.ts";
import { drawingProblems } from "./shared.ts";
import { SPECIFIER, storeMarker, storeProblems } from "./store.ts";

const ENTRIES = [".", "./styled"];
const EXPECTED_EXPORTS = [".", "./styled", "./css", "./registry/*", "./package.json"];
/** The name of a base component, like `IButtonBase`, or of its slot directive, like `IButtonBaseLeading`. */
const BASE_NAME = /Base(?=[A-Z]|$)/;
/** The framework runtimes that ship a server and a client build, and the entry that tells them apart. */
const RUNTIMES: Record<string, { name: string; subpath: string }> = {
	svelte: { name: "svelte", subpath: "." },
	solid: { name: "solid-js", subpath: "./web" },
};
/** The text the server raises a toast with, which no server render may hold. */
const SECRET = `inkline-secret-${randomUUID()}`;
/** What only `toast()`'s code holds, to find the files its store is in. */
const STORE_MARKER = storeMarker(
	readFileSync(join(ROOT, "ui/components/src/components/toast/toast.ts"), "utf8"),
);
/** The extensions a built entry's relative import may leave out, in Vite's order. */
const EXTENSIONS = ["", ".mjs", ".js", ".ts"];

interface ApiReport {
	entries: Record<string, Array<string>>;
	/** The functions the package exports, like `toast`, which go in the `.` entry. */
	functions?: Array<string>;
}

/**
 * The package whose components render only on a server, in Node. Unframework's Astro output keeps a
 * provider's context in `node:async_hooks`, which a browser doesn't have.
 */
const SERVER_ONLY = "@inkline/astro";

interface Manifest {
	name: string;
	exports?: Record<string, Exports>;
	dependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
}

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
	const frameworks = requested.length > 0 ? requested : available;
	const shared = pack(join(ROOT, "ui/shared"), work);
	report("@inkline/shared", checkShared(join(work, "shared"), shared));
	for (const framework of frameworks) {
		report(`@inkline/${framework}`, checkPackage(framework, join(work, framework), shared));
	}
	const license = readFileSync(join(ROOT, "pro/LICENSE"), "utf8");
	for (const framework of frameworks) {
		const { extracted } = unpack(join(ROOT, "pro", framework), join(work, "pro", framework));
		report(`@inkline-pro/${framework}`, proProblems(extracted, license));
	}
} finally {
	rmSync(work, { recursive: true, force: true });
}
if (failures.length > 0) {
	console.error(`\n${failures.length} problem(s) in the packed packages`);
	process.exit(1);
}

/** Prints how a package did, and keeps its problems for the exit. */
function report(name: string, problems: Array<string>): void {
	console.log(`${problems.length === 0 ? "pass" : "FAIL"} ${name}`);
	for (const problem of problems) {
		console.log(`  - ${problem}`);
	}
	failures.push(...problems.map((problem) => `${name}: ${problem}`));
}

/** Packs a package into a folder, and unpacks the tarball beside it. */
function unpack(packageDir: string, dir: string): { tarball: string; extracted: string } {
	const extracted = join(dir, "package");
	mkdirSync(extracted, { recursive: true });
	const tarball = pack(packageDir, dir);
	run("tar", ["-xzf", tarball, "-C", extracted, "--strip-components=1"], dir);
	return { tarball, extracted };
}

/** Packs a package into a folder, and returns the tarball's path. */
function pack(packageDir: string, destination: string): string {
	const output = run("pnpm", ["pack", "--json", "--pack-destination", destination], packageDir);
	return resolve(destination, (JSON.parse(output) as { filename: string }).filename);
}

/** What a project with only the packed `@inkline/shared` in it can't load. */
function checkShared(project: string, tarball: string): Array<string> {
	mkdirSync(project);
	const manifest = { private: true, packageManager };
	writeFileSync(
		join(project, "package.json"),
		JSON.stringify({ ...manifest, dependencies: { "@inkline/shared": `file:${tarball}` } }),
	);
	writeFileSync(join(project, "pnpm-workspace.yaml"), "{}");
	const install = attempt("pnpm", ["install"], project);
	return install
		? [`install: ${install}`]
		: drawingProblems(project, join(ROOT, "ui/shared/drawings"));
}

function checkPackage(framework: string, dir: string, shared: string): Array<string> {
	const project = join(dir, "project");
	mkdirSync(project, { recursive: true });

	const { tarball, extracted } = unpack(join(ROOT, "ui", framework), dir);
	const manifest = readJson<Manifest>(join(extracted, "package.json"));

	const report = readJson<ApiReport>(join(ROOT, "ui", framework, "test/api.json"));
	const toasts = report.functions?.includes("toast") ?? false;
	const problems = checkManifest(report, manifest, extracted);
	if (toasts) {
		problems.push(...storeProblems(extracted, manifest, STORE_MARKER));
	}

	const setup = fixture(framework, manifest.name, SECRET);
	writeProject(project, manifest.name, { tarball, shared }, setup);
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
	problems.push(...checkServer(setup, project, toasts));
	return problems;
}

// ---------------------------------------------------------------------------------------------------
// Manifest

function checkManifest(report: ApiReport, manifest: Manifest, extracted: string): Array<string> {
	const problems: Array<string> = [];
	const keys = Object.keys(manifest.exports ?? {});
	if (keys.join() !== EXPECTED_EXPORTS.join()) {
		problems.push(`exports has ${keys.join(", ")}, not ${EXPECTED_EXPORTS.join(", ")}`);
	}

	const functions = new Set(report.functions ?? []);
	const inBase = (name: string) => BASE_NAME.test(name) || functions.has(name);
	const styledInBase = (report.entries["."] ?? []).filter((name) => !inBase(name));
	const baseInStyled = (report.entries["./styled"] ?? []).filter(inBase);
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
	const serverOnly = manifest.name === SERVER_ONLY;
	for (const problem of baseGraphProblems([...starts], extracted, listed, serverOnly)) {
		problems.push(`".": ${problem}`);
	}
	problems.push(...declarationProblems(extracted, manifest));
	return problems;
}

/** What `.`'s import graph reaches that a base entry mustn't. */
function baseGraphProblems(
	starts: Array<string>,
	root: string,
	listed: Set<string>,
	serverOnly: boolean,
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
			} else if (specifier.startsWith("node:")) {
				if (!serverOnly) {
					problems.add(`${where}, a Node builtin, which a browser doesn't have`);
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

/** Declaration files that name a `virtual:` module or a path outside the package, or lost props. */
function declarationProblems(root: string, manifest: Manifest): Array<string> {
	const problems: Array<string> = [];
	const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((file) =>
		/\.d\.m?ts$/.test(file),
	);
	if (files.length === 0) {
		problems.push("the tarball holds no declaration file");
	}
	const sources = new Map<string, string>();
	for (const file of files) {
		const path = join(root, file);
		const source = readFileSync(path, "utf8");
		sources.set(file, source);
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
	const entries = ENTRIES.flatMap((entry) => {
		const target = resolveExport(manifest.exports, entry, ["types"]);
		return target ? [join(target)] : [];
	});
	problems.push(...lostPropsProblems(sources, entries));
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
	{ tarball, shared }: { tarball: string; shared: string },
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
			// npm has no release of it with what the package was just built on.
			overrides: { "@inkline/shared": `file:${shared}` },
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

// ---------------------------------------------------------------------------------------------------
// Server

function checkServer(
	setup: ReturnType<typeof fixture>,
	project: string,
	toasts: boolean,
): Array<string> {
	let output: string;
	try {
		output = run("pnpm", ["exec", ...setup.server], project);
	} catch (error) {
		return [`server (${setup.server.join(" ")}): ${(error as Error).message}`];
	}
	const read = (files: Array<string>) =>
		files.map((file) => readFileSync(join(project, file), "utf8"));
	const renders: Renders = setup.serverOutput
		? {
				buttons: read(setup.serverOutput.buttons),
				toasters: read(setup.serverOutput.toasters),
			}
		: (JSON.parse(output.trim().split("\n").at(-1) ?? "{}") as Renders);
	const problems: Array<string> = [];
	const buttons = renders.buttons.join("").match(/<button\b/g)?.length ?? 0;
	if (buttons < 2) {
		problems.push(`server: ${buttons} <button> in ${renders.buttons.join(" | ").slice(0, 600)}`);
	}
	problems.push(...toasterProblems(renders, toasts));
	return problems;
}

/** What the two requests' Toasters show that they mustn't: a toast the server raised in the first. */
function toasterProblems({ toasters, id }: Renders, toasts: boolean): Array<string> {
	if (toasters.length !== 2) {
		return [`server: ${toasters.length} Toaster renders, not 2`];
	}
	const problems: Array<string> = [];
	const stacks = toasters.map((html) => /<section\b[\s\S]*?<\/section>/.exec(html)?.[0]);
	toasters.forEach((html, index) => {
		const request = index === 0 ? "the first request" : "the second request";
		const stack = stacks[index];
		if (!stack) {
			problems.push(`server: ${request} renders no Toaster <section> in ${html.slice(0, 300)}`);
		} else if (stack.includes('data-slot="toast"')) {
			problems.push(`server: ${request}'s Toaster shows a toast: ${stack.slice(0, 300)}`);
		}
		if (html.includes(SECRET)) {
			problems.push(`server: ${request}'s HTML holds the toast the first request raised`);
		}
	});
	if (toasts && id !== "") {
		problems.push(
			`server: toast() stored a toast on the server, as ${JSON.stringify(id)}, which the next request would share`,
		);
	}
	if (!toasts && stacks[0] !== stacks[1]) {
		problems.push(`server: the two requests render different stacks: ${stacks.join(" | ")}`);
	}
	return problems;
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
		throw commandError(command, args, error);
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
