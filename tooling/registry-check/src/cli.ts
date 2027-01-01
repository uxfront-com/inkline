/**
 * `pnpm run test:registry [framework...]`: adds the Button's registry item to each framework's
 * starter app, with `inkline add` and with shadcn's command, the two ways a reader does, and checks
 * that it works there. Run `pnpm run build` first. With no framework named, it checks all seven. First,
 * it loads two copies of the packed `@inkline/shared` in one page, which have to share its live region
 * and its dialogs (`copies.ts`). Then each app goes through these steps:
 *
 * 1. **Set up.** The framework's starter, at a pinned version, is scaffolded outside the workspace
 *    and gets Styleframe (`apps.ts`). pnpm installs it with the workspace's supply-chain guard, and
 *    takes `@inkline/<framework>`, `@inkline/shared` and `@inkline/theme` from a local registry of the
 *    packed packages (`npm.ts`).
 * 2. **Add with `inkline`.** The packed command writes the Button's item from the installed package.
 *    Every file lands where the item says, byte for byte, and no other file changes. `inkline diff`
 *    then finds no difference, and the install line the command printed runs as it is.
 * 3. **Add with shadcn.** From the clean app again, shadcn's `add` installs the same item by its URL,
 *    as the docs show it. A local server stands in for the website, with the files it serves at
 *    `/r/<framework>/`. The whole project, its manifest and lockfile included, has to match the one
 *    step 2 left.
 * 4. **Build.** The app builds and type-checks with the starter's own commands.
 * 5. **Render.** The Button has the recipe's classes and background in Chromium, and again from the
 *    server's HTML, with JavaScript off.
 * 6. **Change.** An override in the copied recipe file shows in `inkline diff`, and changes the
 *    Button in both renders, in an app that keeps Styleframe's tree-shaking on and loads no
 *    stylesheet from a package.
 * 7. **Use the File Upload,** on Qwik only (`file-upload.ts`). The app adds it with `inkline`, and in
 *    the built app and in Vite's dev server, the headless and the copied one each take two files, list
 *    them, return them from `fileOf` and send them with a form.
 * 8. **Type-check the List,** on Qwik only. The app adds it with `inkline`, then builds and
 *    type-checks with the copied files in it.
 * 9. **Use Inkline Pro.** `@inkline-pro/<framework>` installs from the local registry with no license
 *    key and no credentials, which that registry refuses. Its Data Table takes the Button's place, the
 *    app builds and type-checks, and the table renders on the server and searches in the browser
 *    (`pro.ts`).
 * 10. **Add the Data Table with a license key.** Inkline Pro's real endpoint runs on Cloudflare's local
 *    runtime, with a stand-in for Polar and the items `pro/components` built (`route.ts`). From the
 *    clean app, `inkline add data-table` and shadcn's `add @inkline-pro/data-table` both fail with no
 *    key, and change no file. With a key, `inkline` writes the item's files and its install line
 *    runs, and shadcn's command, through the registry in `components.json`, leaves the same project.
 *    The app builds and type-checks, the styled table renders with its look, a search leaves the
 *    right rows and says their count, and once `@inkline-pro/<framework>` is gone the build fails and
 *    names it.
 * 11. **Use a key whose subscription ended,** on React only. Its paid year ends between two uploads.
 *    `inkline add data-table` writes the first version. With the later package installed, it writes
 *    nothing, says when the updates ended and names the first version.
 *
 * It needs the npm registry and Playwright's Chromium. It exits with 1 when any step fails, and
 * prints what failed. Set `KEEP_APPS=1` to keep the apps, in the folder it prints.
 */
import { spawn } from "node:child_process";
import {
	existsSync,
	globSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import type { Server } from "node:http";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, extname, join } from "node:path";

import {
	catalogVersion,
	ENV,
	packageManager,
	readJson,
	ROOT,
	workspace,
} from "@inkline/package-check/project";
import type { Browser } from "playwright";
import { chromium } from "playwright";

import type { App } from "./apps.ts";
import { APP_DIR, APPS, RECIPE_FILE } from "./apps.ts";
import type { RegistryItem } from "./command.ts";
import { addItem, describe, packCommand } from "./command.ts";
import { copiesProblems } from "./copies.ts";
import { formServer, uploadPages, useUploads } from "./file-upload.ts";
import type { PackedPackage } from "./npm.ts";
import { listen, pack, packAs, startRegistry } from "./npm.ts";
import { dataTablePage, dataTableProblems } from "./pro.ts";
import { ITEM, KEY_VARIABLE, NAMESPACE, startRoute } from "./route.ts";
import { run, wholeOutput } from "./run.ts";
import type { Tree } from "./tree.ts";
import { differences, readTree, restoreTree } from "./tree.ts";

const SHADCN = "shadcn@4.24.1";
/** The packages `styleframe init` adds, at the `catalog:`'s versions. */
const STYLEFRAME = [
	"styleframe",
	"@styleframe/cli",
	"@styleframe/core",
	"@styleframe/loader",
	"@styleframe/plugin",
	"@styleframe/transpiler",
];
/** The major of `@styleframe/theme` that `styleframe init` adds. */
const STYLEFRAME_THEME = "^4.0.0";
/**
 * The override the check makes in the copied recipe file, which is the one the docs' Theming page
 * teaches, and the style it changes. The recipe sets that style too, so the check fails if its own
 * value wins. It stays on one line, since `inkline diff` starts each line with a `-`.
 */
const RECIPE = "useButtonRecipe(s)";
const OVERRIDE = { property: "border-radius", value: "24px" };
const OVERRIDDEN_RECIPE = `${RECIPE}; s.selector(".button", { borderRadius: "${OVERRIDE.value}" })`;
/** The Qwik app's two servers: of its build, and for development, as its starter's scripts run them. */
const QWIK_PREVIEW = ["vite", "preview"];
const QWIK_DEV = ["vite", "--mode", "ssr"];
/** The one app that uses a key whose subscription ended. */
const ENDED_KEY_APP = "react";
/** The version of Inkline Pro's package that comes out after its paid year, newer than any real one. */
const LATER_VERSION = "99.0.0";
/** Where the server's HTML goes, for an app that renders in the browser. */
const SERVER_PAGE = "server.html";
const CONTENT_TYPES: Record<string, string> = {
	".html": "text/html",
	".js": "text/javascript",
	".mjs": "text/javascript",
	".css": "text/css",
	".svg": "image/svg+xml",
	".json": "application/json",
};

/** The Button, as one page renders it. */
interface Rendered {
	classes: Array<string>;
	background: string;
	overridden: string;
}

const requested = process.argv.slice(2);
const starters = (requested.length > 0 ? requested : Object.keys(APPS)).map((framework) => {
	const app = APPS[framework];
	if (!app) {
		throw new Error(`no starter app for ${framework}: pick from ${Object.keys(APPS).join(", ")}`);
	}
	return { framework, app };
});

const work = mkdtempSync(join(tmpdir(), "inkline-registry-check-"));
const inkline = await packCommand(work);
const theme = await pack("ui/theme", work);
const shared = await pack("ui/shared", work);
const packages: Array<PackedPackage> = [];
/** A later release of Inkline Pro's package, which no item of the workspace names. */
const laterPackages: Array<PackedPackage> = [];
for (const { framework } of starters) {
	const pro = await pack(`pro/${framework}`, work);
	packages.push(await pack(`ui/${framework}`, work), pro);
	if (framework === ENDED_KEY_APP) {
		laterPackages.push(await packAs(pro, LATER_VERSION, work));
	}
}
const registry = await startRegistry([theme, shared, ...packages, ...laterPackages]);
/** The version of each packed package, by its name. */
const packedVersions = Object.fromEntries(
	[theme, ...packages].map(({ manifest }) => [manifest.name, manifest.version]),
);
/** Stands in for the website: the items `pnpm --filter website registry` copies to its `/r/`. */
const items = serveFiles(join(ROOT, "ui/components/dist/registry"));
const itemsUrl = await listen(items);
const route = await startRoute();
/** A key whose subscription runs, so it covers every version. */
const goodKey = route.key();
const browser = await chromium.launch();
const failures: Array<string> = [];
try {
	const copies = join(work, "copies");
	mkdirSync(copies);
	report(
		"two copies of @inkline/shared",
		await copiesProblems(browser, shared, copies, serveFiles),
	);
	const defaultBackground = await browserDefault(browser);
	for (const { framework, app } of starters) {
		const problems: Array<string> = [];
		try {
			problems.push(...(await checkApp(framework, app, defaultBackground)));
		} catch (error) {
			problems.push((error as Error).message);
		}
		report(framework, problems);
	}
} finally {
	await browser.close();
	registry.server.close();
	items.close();
	await route.stop();
	if (process.env.KEEP_APPS) {
		console.log(`The apps are in ${work}`);
	} else {
		rmSync(work, { recursive: true, force: true });
	}
}
if (failures.length > 0) {
	console.error(`\n${failures.length} problem(s) in the starter apps`);
	process.exit(1);
}

/** Prints how one part of the check went, and keeps its problems for the end. */
function report(name: string, problems: Array<string>): void {
	console.log(`${problems.length === 0 ? "pass" : "FAIL"} ${name}`);
	for (const problem of problems) {
		console.log(`  - ${problem}`);
	}
	failures.push(...problems);
}

async function checkApp(
	framework: string,
	app: App,
	defaultBackground: string,
): Promise<Array<string>> {
	const dir = join(work, framework);
	const project = join(dir, APP_DIR);
	mkdirSync(dir);
	write(dir, pnpmFiles());
	await run("pnpm", ["dlx", ...app.starter], dir);
	setUp(`@inkline/${framework}`, app, project);
	await run("pnpm", ["install"], project);

	const buttonItem = readJson<RegistryItem>(
		join(project, `node_modules/@inkline/${framework}/dist/registry/button.json`),
	);
	const clean = readTree(project);
	const { stdout, problems } = await addItem(inkline, buttonItem, { root: project });
	const installLine = stdout.split("\n").find((line) => line.startsWith("pnpm add "));
	if (installLine) {
		// Through a shell, as a reader pastes it.
		await run("sh", ["-c", installLine], project);
	}
	const ours = readTree(project);

	// Back to the clean app, its `node_modules` too, so shadcn's command starts where Inkline's did.
	restoreTree(project, clean);
	await run("pnpm", ["install"], project);
	await run(
		"pnpm",
		["dlx", SHADCN, "add", `${itemsUrl}/${framework}/button.json`, "--yes"],
		project,
	);
	problems.push(
		...differences(ours, readTree(project)).map(
			(path) =>
				`${path} isn't the same after shadcn's \`add\` as after \`inkline add\` and ${installLine ?? "no install line"}`,
		),
	);
	if (problems.length === 0) {
		console.log(
			`${framework}: \`inkline add button\` and shadcn's \`add\` wrote the same ${buttonItem.files.length} files`,
		);
	}
	problems.push(...setupProblems(project));

	for (const command of app.build) {
		await run("pnpm", ["exec", ...command], project);
	}
	const before = await renderButton(app, project);
	for (const [where, button] of Object.entries(before)) {
		if (!button.classes.includes("button")) {
			problems.push(`${where}: no class of the recipe in "${button.classes.join(" ")}"`);
		}
		if (button.background === defaultBackground) {
			problems.push(`${where}: the browser's own background, ${defaultBackground}`);
		}
		if (button.overridden === OVERRIDE.value) {
			problems.push(`${where}: ${OVERRIDE.property} is ${OVERRIDE.value} before the override`);
		}
	}

	edit(project, RECIPE_FILE, RECIPE, OVERRIDDEN_RECIPE);
	const changed = await inkline(["diff", "button"], project);
	if (changed.status !== 2 || !changed.stdout.includes(OVERRIDDEN_RECIPE)) {
		problems.push(`\`inkline diff\` didn't show the override. It ${describe(changed)}`);
	}
	for (const command of app.build) {
		await run("pnpm", ["exec", ...command], project);
	}
	for (const [where, button] of Object.entries(await renderButton(app, project))) {
		if (button.overridden !== OVERRIDE.value) {
			problems.push(
				`${where}: the recipe's override gives ${OVERRIDE.property} ${button.overridden}, not ${OVERRIDE.value}`,
			);
		}
	}
	if (framework === "qwik") {
		const uploadProblems = await checkFileUpload(app, project);
		problems.push(...uploadProblems, ...(await checkList(app, project)));
	}
	problems.push(
		...(await checkPro(framework, app, project)),
		...(await checkRoute(framework, app, project, clean)),
	);
	return problems;
}

/** Installs Inkline Pro's package in the app the steps before left, with no key, and uses it. */
async function checkPro(framework: string, app: App, project: string): Promise<Array<string>> {
	const library = `@inkline-pro/${framework}`;
	await run("pnpm", ["add", `${library}@${packedVersions[library]}`], project);
	write(project, dataTablePage(framework, false));
	for (const command of app.build) {
		await run("pnpm", ["exec", ...command], project);
	}
	const { url, serverPage, stop } = await serve(app, project);
	try {
		const problems = await dataTableProblems(browser, {
			page: url,
			server: `${url}/${serverPage}`,
			// Astro's components run no code in the page.
			live: framework !== "astro",
			styled: false,
		});
		if (problems.length === 0) {
			console.log(
				`${framework}: ${library} installed with INKLINE_PRO_KEY unset and no registry credentials, and the app built`,
			);
		}
		return problems;
	} finally {
		stop();
	}
}

/**
 * Adds the Data Table from Inkline Pro's endpoint to the clean app, with no key and with one, by
 * `inkline` and by shadcn's command, then uses it.
 */
async function checkRoute(
	framework: string,
	app: App,
	project: string,
	clean: Tree,
): Promise<Array<string>> {
	const library = `${NAMESPACE}/${framework}`;
	const shadcnAdd = ["dlx", SHADCN, "add", `${NAMESPACE}/${ITEM}`, "--yes"];
	const item = route.item(framework);
	restoreTree(project, clean);
	write(project, {
		...dataTablePage(framework, true),
		"components.json": route.componentsJson(framework),
	});
	await run("pnpm", ["install"], project);
	const start = readTree(project);
	const problems: Array<string> = [];

	const refused = await inkline(["add", ITEM], project, route.env());
	if (refused.status !== 1 || !refused.stderr.includes(KEY_VARIABLE)) {
		problems.push(`with no key, \`inkline add ${ITEM}\` ${describe(refused)}`);
	}
	const shadcnRefused = await failure(run("pnpm", shadcnAdd, project, route.env()));
	if (!shadcnRefused?.message.includes(KEY_VARIABLE)) {
		problems.push(
			`with no key, shadcn's \`add ${NAMESPACE}/${ITEM}\` ${shadcnRefused?.message ?? "didn't fail"}`,
		);
	}
	problems.push(
		...differences(start, readTree(project)).map((path) => `with no key, ${path} changed`),
	);

	const env = route.env(goodKey);
	const added = await addItem(inkline, item, { root: project, env });
	problems.push(...added.problems);
	const installLine = added.stdout.split("\n").find((line) => line.startsWith("pnpm add "));
	if (!installLine?.includes(`"${library}@`)) {
		problems.push(`\`inkline add ${ITEM}\` printed no install line with ${library}`);
	} else {
		// With no key: the packages are public.
		await run("sh", ["-c", installLine], project);
	}
	const ours = readTree(project);

	restoreTree(project, start);
	await run("pnpm", ["install"], project);
	const unadded = await failure(run("pnpm", shadcnAdd, project, env));
	if (unadded) {
		// With what `inkline add` did with the same key.
		return [...problems, unadded.message];
	}
	const count = problems.length;
	problems.push(
		...differences(ours, readTree(project)).map(
			(path) =>
				`${path} isn't the same after shadcn's \`add ${NAMESPACE}/${ITEM}\` as after \`inkline add ${ITEM}\` and ${installLine ?? "no install line"}`,
		),
	);
	if (problems.length === count) {
		console.log(
			`${framework}: \`shadcn add ${NAMESPACE}/${ITEM}\` wrote the same ${item.files.length} files as \`inkline add ${ITEM}\``,
		);
	}

	const unbuilt = await failure(build(app, project));
	if (unbuilt) {
		// With what the two commands left, which may be why.
		return [...problems, unbuilt.message];
	}
	const { url, serverPage, stop } = await serve(app, project);
	try {
		problems.push(
			...(await dataTableProblems(browser, {
				page: url,
				server: `${url}/${serverPage}`,
				// Astro's components run no code in the page.
				live: framework !== "astro",
				styled: true,
			})),
		);
	} finally {
		stop();
	}
	await run("pnpm", ["remove", library], project);
	// The app built a moment ago, and the package is all that changed.
	const broken = await failure(build(app, project));
	if (!broken) {
		problems.push(`the app still builds without ${library}`);
	} else if (!wholeOutput(broken).includes(library)) {
		problems.push(`without ${library}, the build failed and didn't name it: ${broken.message}`);
	}
	if (problems.length === 0) {
		console.log(
			`${framework}: \`inkline add ${ITEM}\` wrote the item's ${item.files.length} files with ${KEY_VARIABLE} set, the app built, passed its type check and rendered it, and the build without ${library} failed and named it`,
		);
	}
	if (framework === ENDED_KEY_APP) {
		problems.push(...(await checkEndedKey(library, project, start)));
	}
	return problems;
}

/**
 * Uses a key whose subscription ended, and whose paid year ends now: after the first version of the item was uploaded, and
 * before a later one is. `start` is the app before it has the item.
 */
async function checkEndedKey(
	library: string,
	project: string,
	start: Tree,
): Promise<Array<string>> {
	const framework = library.replace(`${NAMESPACE}/`, "");
	const first = route.item(framework);
	const ends = new Date();
	const paid = new Date(ends);
	paid.setUTCFullYear(paid.getUTCFullYear() - 1);
	const env = route.env(await route.endedKey(paid));
	route.uploadLater(framework, LATER_VERSION);

	restoreTree(project, start);
	await run("pnpm", ["install"], project);
	const added = await addItem(inkline, first, { root: project, env });
	const problems = added.problems.map(
		(problem) => `with a key whose subscription ended, ${problem}`,
	);

	restoreTree(project, start);
	await run("pnpm", ["add", `${library}@${LATER_VERSION}`], project);
	const before = readTree(project);
	const refused = await inkline(["add", ITEM], project, env);
	const updatesUntil = ends.toISOString().slice(0, "2027-12-29".length);
	const firstVersion = `${library} ${packedVersions[library]}`;
	if (
		refused.status !== 1 ||
		!refused.stderr.includes(`updates ended on ${updatesUntil}`) ||
		!refused.stderr.includes(firstVersion)
	) {
		problems.push(
			`with a key whose subscription ended and ${library} ${LATER_VERSION} installed, \`inkline add ${ITEM}\` didn't refuse with ${updatesUntil} and ${firstVersion}. It ${describe(refused)}`,
		);
	}
	problems.push(
		...differences(before, readTree(project)).map(
			(path) => `with a key whose subscription ended, ${path} changed after the refusal`,
		),
	);
	if (problems.length === 0) {
		console.log(
			`${framework}: a key whose updates ended on ${updatesUntil} got ${firstVersion}, and was refused ${LATER_VERSION} with that date and that version`,
		);
	}
	return problems;
}

/** The app's own build, then its type check. */
async function build(app: App, project: string): Promise<void> {
	for (const command of app.build) {
		await run("pnpm", ["exec", ...command], project);
	}
}

/** What a command failed with, or nothing when it didn't fail. */
async function failure(command: Promise<unknown>): Promise<Error | undefined> {
	try {
		await command;
		return undefined;
	} catch (error) {
		return error as Error;
	}
}

/** Adds the File Upload to the Qwik app the Button's steps left, and uses it in both servers. */
async function checkFileUpload(app: App, project: string): Promise<Array<string>> {
	const added = await inkline(["add", "file-upload"], project);
	// It leaves the Button's recipe alone, since the steps before changed it, and says so with a 2.
	if (added.status !== 2 || !added.stdout.includes(RECIPE_FILE)) {
		return [`\`inkline add file-upload\` ${describe(added)}`];
	}
	const forms = formServer();
	const problems: Array<string> = [];
	try {
		write(project, uploadPages(`${await listen(forms)}/sent`));
		for (const command of app.build) {
			await run("pnpm", ["exec", ...command], project);
		}
		for (const command of [QWIK_PREVIEW, QWIK_DEV]) {
			const { url, stop } = await startServer(command, project);
			try {
				problems.push(
					...(await useUploads(browser, url)).map((problem) => `${command.join(" ")}: ${problem}`),
				);
			} finally {
				stop();
			}
		}
	} finally {
		forms.close();
	}
	if (problems.length === 0) {
		console.log(
			"qwik: the File Upload listed, returned and sent its files, headless and styled, in the build and the dev server",
		);
	}
	return problems;
}

/**
 * Adds the List to the Qwik app and type-checks it there. Its root is a generic component that
 * renders one of two tags, and its `ref` was once typed for the first alone.
 */
async function checkList(app: App, project: string): Promise<Array<string>> {
	const added = await inkline(["add", "list"], project);
	if (added.status !== 0) {
		return [`\`inkline add list\` ${describe(added)}`];
	}
	try {
		for (const command of app.build) {
			await run("pnpm", ["exec", ...command], project);
		}
	} catch (error) {
		// Returned, not thrown, so what the steps before found is still printed.
		return [(error as Error).message];
	}
	console.log("qwik: the app builds and type-checks with the List");
	return [];
}

// ---------------------------------------------------------------------------------------------------
// The app

/** What makes a folder a pnpm project of its own, with the workspace's pnpm and its guard. */
function pnpmFiles(overrides: Record<string, string> = {}): Record<string, string> {
	return {
		"package.json": JSON.stringify({ private: true, packageManager }),
		"pnpm-workspace.yaml": JSON.stringify({
			// The local registry serves what the workspace just packed.
			minimumReleaseAgeExclude: [
				...workspace.minimumReleaseAgeExclude,
				"@inkline/*",
				"@inkline-pro/*",
			],
			allowBuilds: workspace.allowBuilds,
			overrides,
		}),
		".npmrc": `@inkline:registry=${registry.url}\n@inkline-pro:registry=${registry.url}\n`,
	};
}

/** The `catalog:`'s versions of packages, by their names. */
function catalogVersions(names: Array<string>): Record<string, string> {
	return Object.fromEntries(names.map((name) => [name, catalogVersion(name)]));
}

function setUp(library: string, app: App, project: string): void {
	interface Manifest {
		dependencies?: Record<string, string>;
		devDependencies?: Record<string, string>;
	}
	const manifest = readJson<Manifest>(join(project, "package.json"));
	write(project, {
		...pnpmFiles(catalogVersions(app.overrides ?? [])),
		"package.json": JSON.stringify({
			...manifest,
			packageManager,
			dependencies: {
				...manifest.dependencies,
				[library]: packedVersions[library],
				"@inkline/theme": packedVersions["@inkline/theme"],
			},
			devDependencies: {
				...manifest.devDependencies,
				...catalogVersions(STYLEFRAME),
				"@styleframe/theme": STYLEFRAME_THEME,
				...app.dependencies,
			},
		}),
		...app.files,
	});
	for (const [file, changes] of Object.entries(app.edits ?? {})) {
		for (const [from, to] of changes) {
			edit(project, file, from, to);
		}
	}
}

function write(dir: string, files: Record<string, string>): void {
	for (const [file, content] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, file)), { recursive: true });
		writeFileSync(join(dir, file), content);
	}
}

/** Replaces a text in a file, and fails when the file doesn't hold it. */
function edit(project: string, file: string, from: string, to: string): void {
	const content = readFileSync(join(project, file), "utf8");
	if (!content.includes(from)) {
		throw new Error(`${file} doesn't hold \`${from}\`:\n${content}`);
	}
	writeFileSync(join(project, file), content.replace(from, to));
}

/** What the app's own files hold that the copied recipes make unneeded. */
function setupProblems(project: string): Array<string> {
	return globSync("{*,src/**/*}.{ts,tsx,js,mjs,json,vue,svelte,astro,html,css}", { cwd: project })
		.filter((file) => {
			const content = readFileSync(join(project, file), "utf8");
			return /treeshake:\s*false/.test(content) || /@inkline\/\w+\/css/.test(content);
		})
		.map((file) => `${file} turns tree-shaking off or loads a package's stylesheet`);
}

// ---------------------------------------------------------------------------------------------------
// The renders

/** The app's Button in the browser, and from the server's HTML. */
async function renderButton(app: App, project: string): Promise<Record<string, Rendered>> {
	const { url, serverPage, stop } = await serve(app, project);
	try {
		return {
			browser: await readButton(url, true),
			server: await readButton(`${url}/${serverPage}`, false),
		};
	} finally {
		stop();
	}
}

/** Serves the built app, and says which of its pages is the server's HTML. */
async function serve(
	{ site }: App,
	project: string,
): Promise<{ url: string; serverPage: string; stop: () => void }> {
	if ("command" in site) {
		return { ...(await startServer(site.command, project)), serverPage: "" };
	}

	const dir = join(project, site.dir);
	if (site.server) {
		let html = "";
		for (const command of site.server.commands) {
			html = await run("pnpm", ["exec", ...command], project);
		}
		const page = readFileSync(join(dir, "index.html"), "utf8");
		const { mount } = site.server;
		if (!page.includes(mount)) {
			throw new Error(`index.html doesn't hold \`${mount}\``);
		}
		writeFileSync(
			join(dir, SERVER_PAGE),
			page.replace(mount, () => mount + html),
		);
	}
	const server = serveFiles(dir);
	return {
		url: await listen(server),
		serverPage: site.server ? SERVER_PAGE : "",
		stop: () => {
			server.close();
		},
	};
}

/** Starts one of the app's own servers on a free port, and waits until it answers. */
async function startServer(
	command: Array<string>,
	project: string,
): Promise<{ url: string; stop: () => void }> {
	const port = await freePort();
	const url = `http://127.0.0.1:${port}`;
	const args = ["exec", ...command, "--host", "127.0.0.1", "--port", String(port)];
	// In a group of its own, so stopping it stops the server pnpm starts too.
	const child = spawn("pnpm", args, { cwd: project, env: ENV, stdio: "ignore", detached: true });
	const stop = () => {
		if (child.pid !== undefined) {
			process.kill(-child.pid);
		}
	};
	try {
		await answers(url);
	} catch (error) {
		stop();
		throw error;
	}
	return { url, stop };
}

/** A server of a folder's files, not started yet. */
function serveFiles(dir: string): Server {
	return createServer((request, response) => {
		const path = new URL(request.url ?? "/", "http://localhost").pathname;
		const file = join(dir, path === "/" ? "index.html" : path);
		if (!existsSync(file)) {
			response.writeHead(404).end();
			return;
		}
		const type = CONTENT_TYPES[extname(file)] ?? "application/octet-stream";
		response.writeHead(200, { "content-type": type }).end(readFileSync(file));
	});
}

async function freePort(): Promise<number> {
	const server = createServer();
	const url = await listen(server);
	server.close();
	return Number(new URL(url).port);
}

/** Resolves once a server answers, and fails when it hasn't within half a minute. */
async function answers(url: string): Promise<void> {
	const deadline = Date.now() + 30_000;
	for (;;) {
		try {
			await fetch(url);
			return;
		} catch (error) {
			if (Date.now() > deadline) {
				throw new Error(`${url} didn't answer`, { cause: error });
			}
			await new Promise((resolve) => {
				setTimeout(resolve, 200);
			});
		}
	}
}

async function readButton(url: string, javaScriptEnabled: boolean): Promise<Rendered> {
	const page = await browser.newPage({ javaScriptEnabled });
	const errors: Array<string> = [];
	page.on("pageerror", (error) => errors.push(error.message));
	try {
		await page.goto(url);
		const button = page.locator("button");
		await button.waitFor({ timeout: 10_000 });
		const rendered = await button.evaluate((element, property) => {
			const style = getComputedStyle(element);
			return {
				classes: [...element.classList],
				background: style.backgroundColor,
				overridden: style.getPropertyValue(property),
			};
		}, OVERRIDE.property);
		if (errors.length > 0) {
			throw new Error("the page threw");
		}
		return rendered;
	} catch (error) {
		throw new Error(
			`${url}, with JavaScript ${javaScriptEnabled ? "on" : "off"}: ${[(error as Error).message, ...errors].join("\n")}\n${await page.content()}`,
			{ cause: error },
		);
	} finally {
		await page.close();
	}
}

/** The background the browser gives a button no stylesheet reaches. */
async function browserDefault(chrome: Browser): Promise<string> {
	const page = await chrome.newPage();
	await page.setContent("<button>Save</button>");
	const background = await page
		.locator("button")
		.evaluate((element) => getComputedStyle(element).backgroundColor);
	await page.close();
	return background;
}
