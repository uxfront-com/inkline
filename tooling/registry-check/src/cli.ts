/**
 * `pnpm run test:registry [framework...]`: adds the Button's registry item to each framework's
 * starter app with shadcn's command, the way a reader does, and checks that it works there. Run
 * `pnpm run build` first. With no framework named, it checks all seven. Each app goes through these
 * steps:
 *
 * 1. **Set up.** The framework's starter, at a pinned version, is scaffolded outside the workspace
 *    and gets Styleframe (`apps.ts`). pnpm installs it with the workspace's supply-chain guard, and
 *    takes `@inkline/<framework>` and `@inkline/theme` from a local registry of the packed packages
 *    (`npm.ts`).
 * 2. **Add.** shadcn's `add` installs the Button's item from the installed package. Every file lands
 *    where the item says, byte for byte.
 * 3. **Build.** The app builds and type-checks with the starter's own commands.
 * 4. **Render.** The Button has the recipe's classes and background in Chromium, and again from the
 *    server's HTML, with JavaScript off.
 * 5. **Change.** An override in the copied recipe file changes the Button in both renders, in an app
 *    that keeps Styleframe's tree-shaking on and loads no stylesheet from a package.
 *
 * It needs the npm registry and Playwright's Chromium. It exits with 1 when any step fails, and
 * prints what failed. Set `KEEP_APPS=1` to keep the apps, in the folder it prints.
 */
import { execFile, spawn } from "node:child_process";
import {
	existsSync,
	globSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join } from "node:path";
import { promisify } from "node:util";

import {
	catalogVersion,
	COMMAND_TIMEOUT,
	commandError,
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
import type { PackedPackage } from "./npm.ts";
import { listen, startRegistry } from "./npm.ts";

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
/** The override the check makes in the copied recipe file, and the style it changes. */
const RECIPE = "useButtonRecipe(s)";
const OVERRIDE = { property: "letter-spacing", value: "3px" };
const OVERRIDDEN_RECIPE = `useButtonRecipe(s, { base: { letterSpacing: "${OVERRIDE.value}" } })`;
/** Where the server's HTML goes, for an app that renders in the browser. */
const SERVER_PAGE = "server.html";
const CONTENT_TYPES: Record<string, string> = {
	".html": "text/html",
	".js": "text/javascript",
	".css": "text/css",
	".svg": "image/svg+xml",
};

interface RegistryItem {
	files: Array<{ target: string; content: string }>;
}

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
const theme = await pack("theme");
const packages: Array<PackedPackage> = [];
for (const { framework } of starters) {
	packages.push(await pack(framework));
}
const registry = await startRegistry([theme, ...packages]);
/** The version of each packed package, by its name. */
const packedVersions = Object.fromEntries(
	[theme, ...packages].map(({ manifest }) => [manifest.name, manifest.version]),
);
const browser = await chromium.launch();
const failures: Array<string> = [];
try {
	const defaultBackground = await browserDefault(browser);
	for (const { framework, app } of starters) {
		const problems: Array<string> = [];
		try {
			problems.push(...(await checkApp(framework, app, defaultBackground)));
		} catch (error) {
			problems.push((error as Error).message);
		}
		console.log(`${problems.length === 0 ? "pass" : "FAIL"} ${framework}`);
		for (const problem of problems) {
			console.log(`  - ${problem}`);
		}
		failures.push(...problems);
	}
} finally {
	await browser.close();
	registry.server.close();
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

	const item = `./node_modules/@inkline/${framework}/dist/registry/button.json`;
	await run("pnpm", ["dlx", SHADCN, "add", item, "--yes"], project);
	const problems = [
		...installProblems(readJson<RegistryItem>(join(project, item)), project),
		...setupProblems(project),
	];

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
	return problems;
}

// ---------------------------------------------------------------------------------------------------
// The app

/** Packs a package of the workspace, as `changeset publish` does. */
async function pack(name: string): Promise<PackedPackage> {
	const args = ["pack", "--json", "--pack-destination", work];
	const output = await run("pnpm", args, join(ROOT, "ui", name));
	const { filename } = JSON.parse(output) as { filename: string };
	const tarball = join(work, basename(filename));
	const manifest = await run("tar", ["-xzOf", tarball, "package/package.json"], work);
	return { tarball, manifest: JSON.parse(manifest) as PackedPackage["manifest"] };
}

/** What makes a folder a pnpm project of its own, with the workspace's pnpm and its guard. */
function pnpmFiles(overrides: Record<string, string> = {}): Record<string, string> {
	return {
		"package.json": JSON.stringify({ private: true, packageManager }),
		"pnpm-workspace.yaml": JSON.stringify({
			// The local registry serves what the workspace just packed.
			minimumReleaseAgeExclude: [...workspace.minimumReleaseAgeExclude, "@inkline/*"],
			allowBuilds: workspace.allowBuilds,
			overrides,
		}),
		".npmrc": `@inkline:registry=${registry.url}\n`,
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

/** The item's files that shadcn left out, or wrote with other contents. */
function installProblems(item: RegistryItem, project: string): Array<string> {
	return item.files
		.filter(({ target, content }) => {
			const file = join(project, target);
			return !existsSync(file) || readFileSync(file, "utf8") !== content;
		})
		.map(({ target }) => `shadcn didn't write ${target} as the item has it`);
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
		const port = await freePort();
		const url = `http://127.0.0.1:${port}`;
		const args = ["exec", ...site.command, "--host", "127.0.0.1", "--port", String(port)];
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
		return { url, serverPage: "", stop };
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
	const server = createServer((request, response) => {
		const path = new URL(request.url ?? "/", "http://localhost").pathname;
		const file = join(dir, path === "/" ? "index.html" : path);
		if (!existsSync(file)) {
			response.writeHead(404).end();
			return;
		}
		const type = CONTENT_TYPES[extname(file)] ?? "application/octet-stream";
		response.writeHead(200, { "content-type": type }).end(readFileSync(file));
	});
	return {
		url: await listen(server),
		serverPage: site.server ? SERVER_PAGE : "",
		stop: () => {
			server.close();
		},
	};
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

// ---------------------------------------------------------------------------------------------------
// Processes

/** Runs a command and returns what it printed. It's asynchronous, so the registry can answer it. */
async function run(command: string, args: Array<string>, cwd: string): Promise<string> {
	try {
		const { stdout } = await promisify(execFile)(command, args, {
			cwd,
			env: ENV,
			timeout: COMMAND_TIMEOUT,
			maxBuffer: 64 * 1024 * 1024,
		});
		return stdout;
	} catch (error) {
		throw commandError(command, args, error);
	}
}
