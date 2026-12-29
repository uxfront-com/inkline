/**
 * Runs the command as a reader's shell does, in a child process with its input closed, on made-up
 * projects in a temporary folder.
 */
import { spawn, spawnSync } from "node:child_process";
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
import type { RequestListener, Server } from "node:http";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const CLI = join(import.meta.dirname, "cli.ts");
/**
 * A reader's environment. pnpm's `NODE_PATH` would let Node find this workspace's own packages. Port 1
 * is one `fetch` refuses, so no test asks the real Inkline Pro for a component.
 */
const ENV = {
	...process.env,
	NODE_PATH: "",
	INKLINE_PRO_KEY: "",
	INKLINE_PRO_URL: "http://127.0.0.1:1",
};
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

/** The same, while this process serves Inkline Pro. It returns what the command printed as one text. */
async function inklinePro(args: Array<string>, env: Record<string, string> = {}, cwd = root) {
	const child = spawn(process.execPath, [CLI, ...args], {
		cwd,
		env: { ...ENV, ...env },
		stdio: ["ignore", "pipe", "pipe"],
	});
	let output = "";
	for (const stream of [child.stdout, child.stderr]) {
		stream.setEncoding("utf8").on("data", (text: string) => {
			output += text;
		});
	}
	const status = await new Promise<number | null>((resolve) => {
		child.on("close", resolve);
	});
	return { status, output };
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
		const { status, stderr } = inkline(["add", "button", "Buton"]);
		expect(status).toBe(1);
		expect(stderr).toBe(
			`inkline: @inkline/vue ${VERSION} has no "Buton". It has: button, spinner.\n`,
		);
		expect(files()).toEqual({});
	});

	it("makes no network request for a component the package has", () => {
		project();
		const offline = join(root, "offline.mjs");
		write({
			"offline.mjs": `
import dns from "node:dns";
import net from "node:net";
const refuse = () => { throw new Error("a network request"); };
globalThis.fetch = net.Socket.prototype.connect = dns.lookup = refuse;
`,
		});
		const { status, stderr } = spawnSync(
			process.execPath,
			["--import", pathToFileURL(offline).href, CLI, "add", "button"],
			{ cwd: root, env: ENV, encoding: "utf8" },
		);
		expect(stderr).toBe("");
		expect(status).toBe(0);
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

	it("says nothing of Inkline Pro for a free component", () => {
		project();
		const { stdout } = inkline(["add", "button"]);
		expect(stdout).toContain(`npm install ${INSTALL_LINE}`);
		expect(stdout).not.toContain("Inkline Pro");
		expect(stdout).not.toContain("INKLINE_PRO_KEY");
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

describe("Inkline Pro", () => {
	/** A key no other text here holds, so a search finds each place it leaks to. */
	const KEY = "inkline_pro_MARKED-7f3a";
	/** One whose year of updates has ended. */
	const PAST = "inkline_pro_PAST-7f3a";
	const DATA_TABLE = "components/data-table/styled/IDataTable.vue";
	const PRO_VERSION = "1.3.0";
	const PRO_PACKAGE = `@inkline-pro/vue@${PRO_VERSION}`;
	const COPIED_DATA_TABLE = {
		[`src/inkline/${DATA_TABLE}`]: "<template>\n\t<table />\n</template>\n",
		[`src/inkline/${RECIPES}`]: CONTENT[RECIPES],
	};
	const dataTable = {
		...item("data-table", [DATA_TABLE, RECIPES]),
		dependencies: [PRO_PACKAGE, `@inkline/vue@${VERSION}`],
	};
	dataTable.files[0] = {
		...dataTable.files[0],
		content: COPIED_DATA_TABLE[`src/inkline/${DATA_TABLE}`],
	};

	/** Each request, as the endpoint got it. */
	let requests: Array<{ url: string | undefined; authorization: string | undefined }>;
	let servers: Array<Server>;
	beforeEach(() => {
		requests = [];
		servers = [];
		project();
	});
	afterEach(() => {
		for (const server of servers) {
			server.closeAllConnections();
			server.close();
		}
	});

	/** Installs a version of the Pro package, in the project's `node_modules`. */
	function installPro(version = PRO_VERSION) {
		project(["@inkline/vue", "@inkline-pro/vue"]);
		write({
			"node_modules/@inkline-pro/vue/package.json": JSON.stringify({
				name: "@inkline-pro/vue",
				version,
				exports: { "./package.json": "./package.json" },
			}),
		});
	}

	/** Serves Inkline Pro on a free port, and returns the variable that names it. */
	async function serve(answer: RequestListener = answerAsPro) {
		const server = createServer((request, response) => {
			requests.push({ url: request.url, authorization: request.headers.authorization });
			answer(request, response);
		});
		servers.push(server);
		await new Promise<void>((resolve) => {
			server.listen(0, "127.0.0.1", resolve);
		});
		return { INKLINE_PRO_URL: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
	}

	/** The endpoint's own answers, in its order: the name first, then the key. */
	const answerAsPro: RequestListener = ({ url, headers }, response) => {
		if (url?.split("?")[0] !== "/r/vue/data-table.json") {
			response.writeHead(404).end();
		} else if (headers.authorization === `Bearer ${PAST}`) {
			response.writeHead(403).end(
				JSON.stringify({
					error: "Inkline Pro",
					message: headers.authorization,
					updatesUntil: "2027-12-29",
					newest: "1.2.0",
				}),
			);
		} else if (headers.authorization === `Bearer ${KEY}`) {
			response.end(JSON.stringify(dataTable));
		} else {
			response.writeHead(401).end(`{"error":"${headers.authorization}"}`);
		}
	};

	it("adds a component the package doesn't have, with the key in a header", async () => {
		const env = { ...(await serve()), INKLINE_PRO_KEY: KEY };
		const { status, output } = await inklinePro(["add", "data-table"], env);
		expect(status).toBe(0);
		expect(files()).toEqual(COPIED_DATA_TABLE);
		expect(requests).toEqual([{ url: "/r/vue/data-table.json", authorization: `Bearer ${KEY}` }]);
		expect(output).not.toContain(KEY);
	});

	it("adds a free one beside it, and asks only for the Pro one", async () => {
		const env = { ...(await serve()), INKLINE_PRO_KEY: KEY };
		expect((await inklinePro(["add", "data-table", "button", "data-table"], env)).status).toBe(0);
		expect(files()).toEqual({ ...COPIED, ...COPIED_DATA_TABLE });
		expect(requests).toHaveLength(1);
	});

	it("takes a file both carry from the installed package", async () => {
		const older = { ...dataTable, files: [{ ...dataTable.files[1], content: "older\n" }] };
		const env = await serve((_request, response) => {
			response.end(JSON.stringify(older));
		});
		expect((await inklinePro(["add", "data-table", "button"], env)).status).toBe(0);
		expect(files()).toEqual(COPIED);
	});

	it("shows how a copy differs from the current item", async () => {
		const env = { ...(await serve()), INKLINE_PRO_KEY: KEY };
		await inklinePro(["add", "data-table"], env);
		const same = await inklinePro(["diff", "data-table"], env);
		expect(same.status).toBe(0);
		write({ [`src/inkline/${DATA_TABLE}`]: "<template>\n\t<table class='mine' />\n</template>\n" });
		const { status, output } = await inklinePro(["diff", "data-table"], env);
		expect(status).toBe(2);
		expect(output).toContain("(- yours, + Inkline Pro)");
		expect(output).toContain("    - \t<table class='mine' />\n    + \t<table />\n");
		const kept = await inklinePro(["add", "data-table"], env);
		expect(kept.status).toBe(2);
		expect(kept.output).toContain("1 file differs from Inkline Pro, and was left alone.");
		expect(same.output + output + kept.output).not.toContain(KEY);
	});

	it.each([
		["no key", "", `needs a license key. Set INKLINE_PRO_KEY`],
		["a blank key", " \n", `needs a license key. Set INKLINE_PRO_KEY`],
		[
			"a refused key",
			`${KEY}-typo`,
			"the license key in INKLINE_PRO_KEY was refused: it's mistyped, expired or revoked. Check INKLINE_PRO_KEY",
		],
		["a key no header can hold", `${KEY}\n${KEY}`, "INKLINE_PRO_KEY holds a space or another"],
		["a key with a letter outside ASCII", `${KEY}é`, "INKLINE_PRO_KEY holds a space or another"],
	])("refuses %s, and writes nothing", async (_name, key, message) => {
		const env = { ...(await serve()), INKLINE_PRO_KEY: key };
		for (const command of ["add", "diff"]) {
			const { status, output } = await inklinePro([command, "button", "data-table"], env);
			expect(status).toBe(1);
			expect(output).toContain(message);
			expect(output.trimEnd().split("\n")).toHaveLength(1);
			expect(output).not.toContain("MARKED");
		}
		expect(files()).toEqual({});
	});

	it("reads the key without the spaces around it", async () => {
		const env = { ...(await serve()), INKLINE_PRO_KEY: ` ${KEY}\n` };
		expect((await inklinePro(["add", "data-table"], env)).status).toBe(0);
	});

	it("names each component neither has, and the free ones, with or without a key", async () => {
		const url = await serve();
		for (const key of ["", KEY]) {
			const env = { ...url, INKLINE_PRO_KEY: key };
			const { status, output } = await inklinePro(["add", "tabel", "data-table", "buton"], env);
			expect(status).toBe(1);
			expect(output).toBe(
				`inkline: @inkline/vue ${VERSION} has no "tabel" or "buton", and neither does Inkline Pro. It has: button, spinner.\n`,
			);
		}
		expect(files()).toEqual({});
	});

	it.each(["index", "../data-table", "DataTable", "data-table.json", "a/b", "%2e", ""])(
		"never asks for %j, which is no component's name",
		async (name) => {
			const { status, output } = await inklinePro(["add", name], await serve());
			expect(status).toBe(1);
			expect(output).toContain("It has: button, spinner.");
			expect(requests).toEqual([]);
		},
	);

	it("says when it can't reach the endpoint, and lists the free names", async () => {
		const env = await serve();
		servers[0].close();
		const { status, output } = await inklinePro(["add", "data-table"], {
			...env,
			INKLINE_PRO_KEY: KEY,
		});
		expect(status).toBe(1);
		expect(output).toBe(
			`inkline: @inkline/vue ${VERSION} has no "data-table", and Inkline Pro can't be reached at ${env.INKLINE_PRO_URL}: ECONNREFUSED. It has: button, spinner.\n`,
		);
		expect(files()).toEqual({});
	});

	it("stops waiting for an endpoint that never finishes its answer", async () => {
		const env = await serve((_request, response) => {
			response.write("{");
		});
		const { status, output } = await inklinePro(["add", "data-table"], env);
		expect(status).toBe(1);
		expect(output).toContain("no answer in 10 seconds");
	}, 20_000);

	it("follows no redirect, which could take the key elsewhere", async () => {
		const elsewhere = await serve();
		const env = await serve((_request, response) => {
			response
				.writeHead(302, { location: `${elsewhere.INKLINE_PRO_URL}/r/vue/data-table.json` })
				.end();
		});
		const { status, output } = await inklinePro(["add", "data-table"], {
			...env,
			INKLINE_PRO_KEY: KEY,
		});
		expect(status).toBe(1);
		expect(output).toContain(`answered 302 for "data-table"`);
		expect(requests).toHaveLength(1);
	});

	it("asks for the item of the installed Pro package's version", async () => {
		installPro();
		const env = { ...(await serve()), INKLINE_PRO_KEY: KEY };
		for (const command of ["add", "diff"]) {
			const { status, output } = await inklinePro([command, "data-table"], env);
			expect(status).toBe(0);
			expect(output).not.toContain("install");
		}
		expect(requests.map(({ url }) => url)).toEqual([
			`/r/vue/data-table.json?version=${PRO_VERSION}`,
			`/r/vue/data-table.json?version=${PRO_VERSION}`,
		]);
	});

	it("names the version Inkline Pro has no such component in", async () => {
		installPro();
		const env = { ...(await serve()), INKLINE_PRO_KEY: KEY };
		const { status, output } = await inklinePro(["add", "calendar-grid"], env);
		expect(status).toBe(1);
		expect(output).toContain(
			`has no "calendar-grid", and neither does Inkline Pro ${PRO_VERSION}. It has: button, spinner.`,
		);
	});

	it.each([
		["package-lock.json", "npm install"],
		["pnpm-lock.yaml", "pnpm add"],
	])("says what a key gets after its year of updates, with %s", async (lockfile, add) => {
		installPro();
		const env = { ...(await serve()), INKLINE_PRO_KEY: PAST };
		write({ [lockfile]: "" });
		for (const command of ["add", "diff"]) {
			const { status, output } = await inklinePro([command, "button", "data-table"], env);
			expect(status).toBe(1);
			expect(output).toBe(
				`inkline: the license key in INKLINE_PRO_KEY is good, and its updates ended on 2027-12-29. The newest version it covers is @inkline-pro/vue 1.2.0. Install that one, then run this again:\n${add} "@inkline-pro/vue@1.2.0"\n`,
			);
		}
		expect(files()).toEqual({ [lockfile]: "" });
	});

	it.each([
		"",
		"<!doctype html>",
		"null",
		"3",
		"{}",
		JSON.stringify({ updatesUntil: "2027-12-29", newest: null }),
		JSON.stringify({ newest: "1.2.0" }),
		JSON.stringify({ updatesUntil: 20_271_229, newest: "1.2.0" }),
		JSON.stringify({ updatesUntil: ["2027-12-29"], newest: "1.2.0" }),
		JSON.stringify({ updatesUntil: "2027-12-29", newest: ["1.2.0"] }),
		JSON.stringify({ updatesUntil: `2027-12-29 ${KEY}`, newest: "1.2.0" }),
		JSON.stringify({ updatesUntil: "2027-12-29", newest: `1.2.0-${KEY}` }),
		JSON.stringify({ updatesUntil: "2027-12-29", newest: '1.2.0"; echo MARKED; "' }),
		JSON.stringify({ updatesUntil: "2027-12-29\n", newest: "1.2.0\nMARKED" }),
	])("repeats nothing of a 403 without a date and a version: %s", async (body) => {
		installPro();
		const env = await serve((_request, response) => {
			response.writeHead(403).end(body);
		});
		const { status, output } = await inklinePro(["add", "button", "data-table"], {
			...env,
			INKLINE_PRO_KEY: KEY,
		});
		expect(status).toBe(1);
		expect(output).toBe(
			`inkline: ${env.INKLINE_PRO_URL} answered 403 for "data-table". Try again in a few minutes.\n`,
		);
		expect(files()).toEqual({});
	});

	it("says a key past its year covers no version of a component that came out later", async () => {
		installPro();
		const env = await serve((_request, response) => {
			response.writeHead(403).end(JSON.stringify({ message: KEY, updatesUntil: "2027-12-29" }));
		});
		for (const command of ["add", "diff"]) {
			const { status, output } = await inklinePro([command, "button", "data-table"], {
				...env,
				INKLINE_PRO_KEY: KEY,
			});
			expect(status).toBe(1);
			expect(output).toBe(
				'inkline: the license key in INKLINE_PRO_KEY is good, and its updates ended on 2027-12-29. "data-table" came out after that, so the key covers no version of it. Renew your license to get it.\n',
			);
		}
		expect(files()).toEqual({});
	});

	it("says which version to install when Inkline Pro has the component for another one", async () => {
		installPro();
		const env = await serve((_request, response) => {
			response.writeHead(409).end(JSON.stringify({ message: KEY, newest: "1.1.0" }));
		});
		write({ "pnpm-lock.yaml": "" });
		for (const command of ["add", "diff"]) {
			const { status, output } = await inklinePro([command, "button", "data-table"], {
				...env,
				INKLINE_PRO_KEY: KEY,
			});
			expect(status).toBe(1);
			expect(output).toBe(
				`inkline: Inkline Pro has "data-table", but not for @inkline-pro/vue ${PRO_VERSION}. The newest version the license key in INKLINE_PRO_KEY covers is @inkline-pro/vue 1.1.0. Install that one, then run this again:\npnpm add "@inkline-pro/vue@1.1.0"\n`,
			);
		}
		expect(files()).toEqual({ "pnpm-lock.yaml": "" });
	});

	it.each(["", "{}", JSON.stringify({ newest: `1.1.0-${KEY}` }), JSON.stringify({ newest: 1 })])(
		"repeats nothing of a 409 without a version: %s",
		async (body) => {
			installPro();
			const env = await serve((_request, response) => {
				response.writeHead(409).end(body);
			});
			const { status, output } = await inklinePro(["add", "data-table"], {
				...env,
				INKLINE_PRO_KEY: KEY,
			});
			expect(status).toBe(1);
			expect(output).toBe(
				`inkline: ${env.INKLINE_PRO_URL} answered 409 for "data-table". Try again in a few minutes.\n`,
			);
			expect(files()).toEqual({});
		},
	);

	it("says when Inkline Pro can't check keys, and never that the key is wrong", async () => {
		const env = await serve((_request, response) => {
			response.writeHead(503).end(`{"message":"${KEY}"}`);
		});
		const { status, output } = await inklinePro(["add", "button", "data-table"], {
			...env,
			INKLINE_PRO_KEY: KEY,
		});
		expect(status).toBe(1);
		expect(output).toBe(
			"inkline: Inkline Pro can't check license keys right now, and the one in INKLINE_PRO_KEY may be fine. Try again in a few minutes.\n",
		);
		expect(files()).toEqual({});
	});

	it("says nothing of a key on a 503 when there's none", async () => {
		const env = await serve((_request, response) => {
			response.writeHead(503).end();
		});
		const { status, output } = await inklinePro(["add", "data-table"], env);
		expect(status).toBe(1);
		expect(output).toContain(`answered 503 for "data-table". Try again`);
	});

	it.each([
		"",
		"<!doctype html>",
		"null",
		"3",
		"[]",
		"{}",
		JSON.stringify({ ...dataTable, name: "calendar" }),
		JSON.stringify({ ...dataTable, dependencies: [1] }),
		JSON.stringify({ ...dataTable, files: [] }),
		JSON.stringify({ ...dataTable, files: [null] }),
		JSON.stringify({ ...dataTable, files: [{ path: "a", target: "a" }] }),
	])("refuses an answer that isn't the item: %s", async (body) => {
		const env = await serve((_request, response) => {
			response.end(body);
		});
		const { status, output } = await inklinePro(["add", "button", "data-table"], env);
		expect(status).toBe(1);
		expect(output).toContain(`isn't the component "data-table"`);
		expect(output).not.toContain("    at ");
		expect(files()).toEqual({});
	});

	it("refuses an item with a file outside the project", async () => {
		const outside = { ...dataTable, files: [{ path: "x", target: "../x", content: "x" }] };
		const env = await serve((_request, response) => {
			response.end(JSON.stringify(outside));
		});
		const { status, output } = await inklinePro(["add", "button", "data-table"], env);
		expect(status).toBe(1);
		expect(output).toContain("is outside the project");
		expect(files()).toEqual({});
	});

	it.each([
		"http://pro.example.com",
		"http://localhost.example.com",
		"http://127.0.0.1.example.com",
		"ftp://localhost",
		"pro.example.com",
		`https://${KEY}@pro.example.com`,
	])("sends nothing to %s", async (url) => {
		const env = { INKLINE_PRO_URL: url, INKLINE_PRO_KEY: KEY };
		const { status, output } = await inklinePro(["add", "data-table"], env);
		expect(status).toBe(1);
		expect(output).toContain("INKLINE_PRO_URL isn't an address");
		expect(output).not.toContain(KEY);
	});

	it("keeps the path of INKLINE_PRO_URL", async () => {
		const { INKLINE_PRO_URL } = await serve();
		await inklinePro(["add", "data-table"], { INKLINE_PRO_URL: `${INKLINE_PRO_URL}//pro/?a=b` });
		expect(requests[0]?.url).toBe("//pro/r/vue/data-table.json");
	});

	it("names a missing Pro package in the normal install line, with nothing to set up", async () => {
		const env = { ...(await serve()), INKLINE_PRO_KEY: KEY };
		const { output } = await inklinePro(["add", "data-table"], env);
		expect(output.split("\n")).toContain(`npm install "${PRO_PACKAGE}"`);
		expect(output).not.toMatch(/registry|npmrc|token|INKLINE_PRO_KEY/i);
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
