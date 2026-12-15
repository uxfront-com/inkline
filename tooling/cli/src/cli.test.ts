/**
 * Runs the command as a reader's shell does, in a child process with its input closed, on made-up
 * projects in a temporary folder.
 */
import { spawnSync } from "node:child_process";
import {
	chmodSync,
	existsSync,
	globSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const CLI = join(import.meta.dirname, "cli.ts");
/** A reader's environment. pnpm's `NODE_PATH` would let Node find this workspace's own packages. */
const ENV = { ...process.env, NODE_PATH: "" };
const VERSION = "0.4.0";
const RUNTIME = "@styleframe/runtime@^3.2.3";
const INSTALL_LINE = `"${RUNTIME}"`;

const BUTTON = "components/button/styled/IButton.vue";
const SPINNER = "components/spinner/styled/ISpinner.vue";
const RECIPES = "recipes.ts";
/** What the made-up package holds, by path. The Button's item carries the Spinner's file. */
const CONTENT: Record<string, string> = {
	[BUTTON]: "<template>\n\t<button />\n</template>\n",
	[SPINNER]: "<template>\n\t<svg />\n</template>\n",
	[RECIPES]: "export type Button = string;\n",
};

let root: string;
beforeEach(() => {
	root = realpathSync(mkdtempSync(join(tmpdir(), "inkline-cli-")));
});
afterEach(() => {
	rmSync(root, { recursive: true, force: true });
});

function write(files: Record<string, string>, dir = root): void {
	for (const [file, content] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, file)), { recursive: true });
		writeFileSync(join(dir, file), content);
	}
}

function item(
	name: string,
	paths: Array<string>,
	target = (path: string) => `src/inkline/${path}`,
) {
	return {
		name,
		dependencies: [`@inkline/vue@${VERSION}`, `@inkline/theme@${VERSION}`, RUNTIME],
		files: paths.map((path) => ({ path, target: target(path), content: CONTENT[path] ?? "x\n" })),
	};
}

const ITEMS = [item("button", [BUTTON, SPINNER, RECIPES]), item("spinner", [SPINNER, RECIPES])];

/** Installs `@inkline/<framework>` with these items in a folder's `node_modules`. */
function install(framework = "vue", items = ITEMS, dir = root): void {
	write(
		{
			"package.json": JSON.stringify({
				name: `@inkline/${framework}`,
				version: VERSION,
				exports: { "./registry/*": "./dist/registry/*", "./package.json": "./package.json" },
			}),
			"dist/registry/index.json": JSON.stringify({ items: items.map(({ name }) => ({ name })) }),
			...Object.fromEntries(
				items.map((each) => [`dist/registry/${each.name}.json`, JSON.stringify(each)]),
			),
		},
		join(dir, "node_modules/@inkline", framework),
	);
}

/** A project that lists these packages, with `@inkline/vue` installed. */
function project(packages = ["@inkline/vue", "@inkline/theme"], field = "dependencies"): void {
	write({
		"package.json": JSON.stringify({
			[field]: Object.fromEntries(packages.map((name) => [name, "*"])),
		}),
	});
	install();
}

function inkline(args: Array<string>, cwd = root) {
	const { status, stdout, stderr } = spawnSync(process.execPath, [CLI, ...args], {
		cwd,
		env: ENV,
		encoding: "utf8",
		stdio: ["ignore", "pipe", "pipe"],
	});
	return { status, stdout, stderr };
}

/** The project's own files, by path. */
function files(dir = root): Record<string, string> {
	return Object.fromEntries(
		globSync("**/*", { cwd: dir, exclude: (name) => name === "node_modules" })
			.filter((file) => file !== "package.json" && statSync(join(dir, file)).isFile())
			.sort()
			.map((file) => [file.replaceAll("\\", "/"), readFileSync(join(dir, file), "utf8")]),
	);
}

const COPIED = Object.fromEntries(
	Object.entries(CONTENT).map(([path, content]) => [`src/inkline/${path}`, content]),
);

describe("inkline add", () => {
	it("writes each file of the item to its target, the files of the items it needs included", () => {
		project();
		const { status, stdout, stderr } = inkline(["add", "button"]);
		expect(stderr).toBe("");
		expect(status).toBe(0);
		expect(files()).toEqual(COPIED);
		expect(stdout).toContain(`added      ${join("src/inkline", BUTTON)}`);
	});

	it.each(["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"])(
		"finds the package in %s",
		(field) => {
			project(["@inkline/vue"], field);
			expect(inkline(["add", "spinner"]).status).toBe(0);
		},
	);

	it("keeps the tree under --path, relative to the current folder", () => {
		project();
		mkdirSync(join(root, "src/deep"), { recursive: true });
		expect(inkline(["add", "button", "--path", "ui"], join(root, "src/deep")).status).toBe(0);
		expect(files()).toEqual(
			Object.fromEntries(
				Object.entries(CONTENT).map(([path, content]) => [`src/deep/ui/${path}`, content]),
			),
		);
	});

	it("skips identical files, and exits 0", () => {
		project();
		inkline(["add", "button"]);
		const { status, stdout } = inkline(["add", "button"]);
		expect(status).toBe(0);
		expect(stdout).toContain(`unchanged  ${join("src/inkline", BUTTON)}`);
		expect(stdout).not.toContain("added");
	});

	it("handles a file two components share once", () => {
		project();
		const { status, stdout } = inkline(["add", "button", "spinner"]);
		expect(status).toBe(0);
		expect(stdout.split(join("src/inkline", RECIPES))).toHaveLength(2);
	});

	it("handles a component named twice once", () => {
		project();
		const { status, stdout } = inkline(["add", "spinner", "spinner"]);
		expect(status).toBe(0);
		expect(stdout.split(join("src/inkline", SPINNER))).toHaveLength(2);
	});

	it("counts a copy with CRLF line endings as identical, and leaves it as it is", () => {
		project();
		const crlf = (CONTENT[BUTTON] ?? "").replaceAll("\n", "\r\n");
		write({ [`src/inkline/${BUTTON}`]: crlf });
		expect(inkline(["add", "button", "--overwrite"]).status).toBe(0);
		expect(files()[`src/inkline/${BUTTON}`]).toBe(crlf);
	});

	it("leaves a file that differs alone, says so, writes the others and exits 2", () => {
		project();
		write({ [`src/inkline/${BUTTON}`]: "mine\n" });
		const { status, stdout } = inkline(["add", "button"]);
		expect(status).toBe(2);
		expect(files()).toEqual({ ...COPIED, [`src/inkline/${BUTTON}`]: "mine\n" });
		expect(stdout).toContain(`kept       ${join("src/inkline", BUTTON)}`);
		expect(stdout).toContain(`1 file differs from @inkline/vue ${VERSION}, and was left alone.`);
		expect(stdout).toContain("npx inkline diff button");
		expect(stdout).toContain("npx inkline add button --overwrite");
		expect(stdout).not.toContain("edited");
	});

	it("names the options it was run with in the commands it suggests", () => {
		project();
		write({ [`my ui/${BUTTON}`]: "mine\n" });
		const { stdout } = inkline(["add", "button", "--path", "my ui", "--framework", "vue"]);
		expect(stdout).toContain(`npx inkline diff button --path "my ui" --framework vue`);
	});

	it("replaces a file that differs with --overwrite, and exits 0", () => {
		project();
		write({ [`src/inkline/${BUTTON}`]: "mine\n" });
		const { status, stdout } = inkline(["add", "button", "--overwrite"]);
		expect(status).toBe(0);
		expect(files()).toEqual(COPIED);
		expect(stdout).toContain(`replaced   ${join("src/inkline", BUTTON)}`);
	});

	it("writes nothing when one of the names is wrong, and lists the ones there are", () => {
		project();
		const { status, stderr } = inkline(["add", "button", "buton"]);
		expect(status).toBe(1);
		expect(stderr).toBe(
			`inkline: @inkline/vue ${VERSION} has no "buton". It has: button, spinner.\n`,
		);
		expect(files()).toEqual({});
	});

	it.each(["../button", "index", "constructor", "Button", ""])("refuses the name %j", (name) => {
		project();
		expect(inkline(["add", name]).status).toBe(1);
		expect(files()).toEqual({});
	});
});

describe("the install line", () => {
	it("names each package the item lists and the project lacks, once, on a line of its own", () => {
		project();
		const { status, stdout } = inkline(["add", "button", "spinner"]);
		expect(status).toBe(0);
		expect(stdout.split("\n")).toContain(`npm install ${INSTALL_LINE}`);
		expect(stdout.split(RUNTIME)).toHaveLength(2);
	});

	it("covers every component named", () => {
		project();
		install("vue", [
			item("button", [BUTTON]),
			{ ...item("spinner", [SPINNER]), dependencies: ["@scope/motion@^1.0.0", RUNTIME] },
		]);
		expect(inkline(["add", "button", "spinner"]).stdout.split("\n")).toContain(
			`npm install ${INSTALL_LINE} "@scope/motion@^1.0.0"`,
		);
	});

	it("isn't there when nothing is missing", () => {
		project(["@inkline/vue", "@inkline/theme", "@styleframe/runtime"]);
		expect(inkline(["add", "button"]).stdout).not.toContain("install");
	});

	it.each([
		["pnpm-lock.yaml", "pnpm add"],
		["yarn.lock", "yarn add"],
		["bun.lock", "bun add"],
		["bun.lockb", "bun add"],
		["package-lock.json", "npm install"],
		["npm-shrinkwrap.json", "npm install"],
	])("follows %s, over a lockfile further up", (lockfile, command) => {
		const app = join(root, "app");
		write({ "yarn.lock": "", "app/package.json": `{"dependencies":{"@inkline/vue":"*"}}` });
		write({ [lockfile]: "" }, app);
		install();
		expect(inkline(["add", "button"], app).stdout).toContain(`\n${command} "`);
	});

	it("follows a lockfile further up when the project has none", () => {
		write({ "yarn.lock": "", "apps/web/package.json": `{"dependencies":{"@inkline/vue":"*"}}` });
		install();
		expect(inkline(["add", "button"], join(root, "apps/web")).stdout).toContain("\nyarn add ");
	});
});

describe("inkline diff", () => {
	it("exits 0 when every file is identical, and writes nothing", () => {
		project();
		inkline(["add", "button"]);
		const { status, stdout } = inkline(["diff", "button"]);
		expect(status).toBe(0);
		expect(stdout).toContain(`identical  ${join("src/inkline", BUTTON)}`);
		expect(files()).toEqual(COPIED);
	});

	it("prints the lines that differ, and exits 2", () => {
		project();
		inkline(["add", "button"]);
		write({
			[`src/inkline/${BUTTON}`]: `<template>\r\n\t<button class="mine" />\r\n</template>\r\n`,
		});
		const { status, stdout } = inkline(["diff", "button"]);
		expect(status).toBe(2);
		expect(stdout).toContain(`differs    ${join("src/inkline", BUTTON)}`);
		expect(stdout).toContain(
			`    @@ line 1 @@\n      <template>\n    - \t<button class="mine" />\n    + \t<button />\n      </template>\n`,
		);
	});

	it("prints the space at the end of a line, when that's all that differs", () => {
		project();
		inkline(["add", "button"]);
		write({ [`src/inkline/${BUTTON}`]: "<template>\n\t<button /> \t \n</template>\n" });
		const { status, stdout } = inkline(["diff", "button"]);
		expect(status).toBe(2);
		expect(stdout).toContain("    - \t<button /> \t \n    + \t<button />\n");
	});

	it("names a missing file and the command that adds it, and exits 2", () => {
		project();
		const { status, stdout } = inkline(["diff", "spinner"]);
		expect(status).toBe(2);
		expect(stdout).toContain(`missing    ${join("src/inkline", SPINNER)}`);
		expect(stdout).toContain("npx inkline add spinner");
		expect(files()).toEqual({});
	});
});

describe("the framework", () => {
	beforeEach(() => {
		project(["@inkline/vue", "@inkline/react"]);
		install("react", [item("badge", ["components/badge/IBadge.tsx"])]);
	});

	it("asks for --framework when the project lists two", () => {
		const { status, stderr } = inkline(["add", "button"]);
		expect(status).toBe(1);
		expect(stderr).toContain("lists @inkline/react and @inkline/vue");
		expect(stderr).toContain("--framework react or --framework vue");
	});

	it("takes the one --framework names", () => {
		expect(inkline(["add", "badge", "--framework", "react"]).status).toBe(0);
		expect(Object.keys(files())).toEqual(["src/inkline/components/badge/IBadge.tsx"]);
	});

	it.each(["svelte", "theme", ""])("refuses %j, which the project doesn't list", (name) => {
		const { status, stderr } = inkline(["add", "button", `--framework=${name}`]);
		expect(status).toBe(1);
		expect(stderr).toContain(`doesn't list @inkline/${name}. Pass --framework react or`);
	});
});

describe("a project it can't read", () => {
	it("says which package.json lists no framework, and how to install one", () => {
		write({ "package.json": "{}", "src/a.ts": "" });
		const { status, stderr } = inkline(["add", "button"], join(root, "src"));
		expect(status).toBe(1);
		expect(stderr).toContain(`${join(root, "package.json")} lists no @inkline/<framework> package`);
		expect(stderr).toContain(`npm install "@inkline/react"`);
	});

	it("says when the package isn't installed", () => {
		write({ "package.json": `{"dependencies":{"@inkline/vue":"*"}}` });
		const { status, stderr } = inkline(["add", "button"]);
		expect(status).toBe(1);
		expect(stderr).toContain("lists @inkline/vue, and it isn't installed");
	});

	it("says when the installed version has no registry", () => {
		project();
		write({ "package.json": `{"version":"0.0.0"}` }, join(root, "node_modules/@inkline/vue"));
		rmSync(join(root, "node_modules/@inkline/vue/dist"), { recursive: true });
		const { status, stderr } = inkline(["add", "button"]);
		expect(status).toBe(1);
		expect(stderr).toContain("@inkline/vue 0.0.0 has no components to add");
	});

	it("says the same when its `exports` leaves the registry out", () => {
		project();
		write(
			{ "package.json": `{"version":"0.1.0","exports":{"./package.json":"./package.json"}}` },
			join(root, "node_modules/@inkline/vue"),
		);
		const { status, stderr } = inkline(["add", "button"]);
		expect(status).toBe(1);
		expect(stderr).toBe(
			"inkline: @inkline/vue 0.1.0 has no components to add. Update @inkline/vue to its latest version.\n",
		);
	});

	it.each(["", "{", "null", "3"])("names a package.json that holds %j", (content) => {
		write({ "package.json": content });
		const { status, stderr } = inkline(["add", "button"]);
		expect(status).toBe(1);
		expect(stderr).toContain(`inkline: can't read ${join(root, "package.json")}: `);
		expect(stderr).not.toContain("    at ");
	});

	it("reads a package.json that starts with a byte order mark", () => {
		project();
		write({ "package.json": `\uFEFF{"dependencies":{"@inkline/vue":"*"}}` });
		expect(inkline(["add", "button"]).status).toBe(0);
	});
});

describe("where it runs", () => {
	it("works from a subfolder of an app whose package is hoisted to the monorepo's root", () => {
		write({
			"package.json": "{}",
			"apps/web/package.json": `{"dependencies":{"@inkline/vue":"*"}}`,
			"apps/web/src/deep/a.ts": "",
		});
		install();
		expect(inkline(["add", "button"], join(root, "apps/web/src/deep")).status).toBe(0);
		expect(existsSync(join(root, "apps/web/src/inkline", BUTTON))).toBe(true);
	});

	it("asks Yarn's .pnp.cjs when there's no node_modules", () => {
		write({
			"package.json": "{}",
			"apps/web/package.json": `{"dependencies":{"@inkline/vue":"*"}}`,
			// Yarn's own `setup` patches the same two things: where Node looks, and how `fs` reads.
			".pnp.cjs": `
const fs = require("node:fs");
const Module = require("node:module");
exports.setup = () => {
	process.versions.pnp = "3";
	const resolve = Module._resolveFilename;
	Module._resolveFilename = (request, ...rest) =>
		request.startsWith("@inkline/vue/")
			? "/zip/" + request.replace("@inkline/vue/registry", "dist/registry")
			: resolve(request, ...rest);
	const read = fs.readFileSync;
	fs.readFileSync = (file, ...rest) =>
		String(file).startsWith("/zip/")
			? read(__dirname + "/cache/node_modules/@inkline/vue/" + String(file).slice(5).replace("@inkline/vue/", ""), ...rest)
			: read(file, ...rest);
};
`,
		});
		install("vue", ITEMS, join(root, "cache"));
		const { status, stderr } = inkline(["add", "button"], join(root, "apps/web"));
		expect(stderr).toBe("");
		expect(status).toBe(0);
		expect(files(join(root, "apps/web"))).toEqual(COPIED);
	});
});

describe("a file outside the project", () => {
	it.each(["../x", "/etc/inkline-x"])("refuses the target %s, and writes nothing", (target) => {
		project();
		install("vue", [
			item("button", [BUTTON]),
			item("spinner", [SPINNER, RECIPES], (path) => (path === RECIPES ? target : path)),
		]);
		const { status, stderr } = inkline(["add", "button", "spinner"]);
		expect(status).toBe(1);
		expect(stderr).toContain(`is outside the project, ${root}`);
		expect(files()).toEqual({});
		expect(existsSync(join(root, target))).toBe(false);
	});

	it("refuses a --path outside the project", () => {
		write({ "app/package.json": `{"dependencies":{"@inkline/vue":"*"}}` });
		install("vue", ITEMS, join(root, "app"));
		const { status, stderr } = inkline(["add", "button", "--path", "../ui"], join(root, "app"));
		expect(status).toBe(1);
		expect(stderr).toContain(`is outside the project, ${join(root, "app")}`);
		expect(existsSync(join(root, "ui"))).toBe(false);
	});
});

describe("a write that fails", () => {
	it("exits 1 before it writes anything, when it can see the failure coming", () => {
		project();
		// A file where the Spinner's folder goes.
		write({ "src/inkline/components/spinner": "" });
		const { status, stderr } = inkline(["add", "button"]);
		expect(status).toBe(1);
		expect(stderr).toContain("inkline: can't read");
		expect(files()).toEqual({ "src/inkline/components/spinner": "" });
	});

	it.skipIf(process.platform === "win32" || process.getuid?.() === 0)(
		"exits 1, and lists the files it had written",
		() => {
			project();
			mkdirSync(join(root, "src/inkline/components/spinner"), { recursive: true });
			chmodSync(join(root, "src/inkline/components/spinner"), 0o555);
			const { status, stderr } = inkline(["add", "button"]);
			chmodSync(join(root, "src/inkline/components/spinner"), 0o755);
			expect(status).toBe(1);
			expect(stderr).toContain("inkline: can't write");
			expect(stderr).toContain(
				`These files were written before it:\n${join("src/inkline", BUTTON)}\n`,
			);
		},
	);
});

describe("the command line", () => {
	it("prints how to use it with --help, the exit codes included", () => {
		const { status, stdout } = inkline(["--help"]);
		expect(status).toBe(0);
		expect(stdout).toContain("inkline add <component...>");
		expect(stdout).toContain("Exit codes:");
	});

	it.each([[[]], [["remove", "button"]], [["add", "button", "--nope"]], [["add", "--path"]]])(
		"says how to use it, and exits 1, for %j",
		(args) => {
			const { status, stderr } = inkline(args);
			expect(status).toBe(1);
			expect(stderr).toContain("Usage:");
			expect(stderr).not.toContain("    at ");
		},
	);

	it.each(["add", "diff"])("asks %s for a component", (command) => {
		const { status, stderr } = inkline([command]);
		expect(status).toBe(1);
		expect(stderr).toBe(
			`inkline: name at least one component, like \`inkline ${command} button\`.\n`,
		);
	});

	it("refuses --overwrite on diff", () => {
		project();
		inkline(["add", "button"]);
		const { status, stderr } = inkline(["diff", "button", "--overwrite"]);
		expect(status).toBe(1);
		expect(stderr).toContain("`inkline diff` writes nothing, so it takes no --overwrite");
	});

	it("refuses an empty --path, like a script's unset variable", () => {
		project();
		const { status, stderr } = inkline(["add", "button", "--path", ""]);
		expect(status).toBe(1);
		expect(stderr).toContain("--path is empty");
		expect(files()).toEqual({});
	});

	it.each([
		["init", []],
		["generate", ["--config", "x"]],
	])("sends the old command's `inkline %s` to inkline@2, in one line", (command, rest) => {
		const { status, stdout, stderr } = inkline([command, ...rest]);
		expect(status).toBe(1);
		expect(stdout).toBe("");
		expect(stderr.trimEnd().split("\n")).toHaveLength(1);
		expect(stderr).toContain(`npx inkline@2 ${command}`);
	});
});
