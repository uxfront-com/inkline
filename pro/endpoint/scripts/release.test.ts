/** `release:upload`, into a local bucket, read back through the endpoint. */
import { spawnSync } from "node:child_process";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { Release } from "../src/releases.ts";
import type { Endpoint, Polar } from "./local.ts";
import { BENEFIT, startEndpoint, startPolar, temporaryFolder, writeFiles } from "./local.ts";

const KEY = "INKPRO-RELEASE-TEST";
const ENDPOINT = join(import.meta.dirname, "..");

let polar: Polar;
let endpoint: Endpoint;

type Versions = Record<string, string>;

/**
 * A folder laid out as `pro/` is: the version of each framework's package, and its items, each with
 * `content` in it.
 */
function built(versions: Versions, content = "first", names = ["data-table", "kanban"]): string {
	const folder = temporaryFolder();
	for (const [framework, version] of Object.entries(versions)) {
		const items = `components/dist/registry/${framework}`;
		writeFiles(folder, {
			[`${framework}/package.json`]: JSON.stringify({ version }),
			[`${items}/index.json`]: JSON.stringify({ name: `@inkline-pro/${framework}` }),
			...Object.fromEntries(
				names.map((name) => [
					`${items}/${name}.json`,
					JSON.stringify({ name, files: [`${content} ${version}`] }),
				]),
			),
		});
	}
	return folder;
}

async function read(path: string) {
	// The uploads between two reads take longer than the local runtime keeps a connection open.
	const headers = { authorization: `Bearer ${KEY}`, connection: "close" };
	const response = await fetch(endpoint.url + path, { headers });
	return { status: response.status, body: (await response.json()) as { files?: Array<string> } };
}

/** What the bucket holds at a path, read as the script reads it, or nothing. */
function stored(path: string): string | undefined {
	const args = ["r2", "object", "get", `inkline-pro/${path}`, "--pipe", "--local"];
	const { status, stdout } = spawnSync(
		join(ENDPOINT, "node_modules/.bin/wrangler"),
		[...args, "--persist-to", endpoint.state],
		{ cwd: ENDPOINT, encoding: "utf8" },
	);
	return status === 0 ? stdout : undefined;
}

const listOf = (framework: string) =>
	JSON.parse(stored(`r/${framework}/releases.json`) ?? "[]") as Array<Release>;

beforeAll(async () => {
	polar = await startPolar();
	polar.keys.set(KEY, {
		benefit_id: BENEFIT,
		created_at: new Date().toISOString(),
		expires_at: null,
	});
	endpoint = await startEndpoint(polar.url);
});

afterAll(async () => {
	await endpoint?.stop();
	await polar?.stop();
});

describe("release:upload", () => {
	it("uploads each framework under its own package's version", async () => {
		const { status, output } = endpoint.upload(built({ react: "1.0.0", vue: "1.0.1" }));
		expect(status, output).toBe(0);
		expect(output).toContain("Uploaded react 1.0.0. Items: 2.");
		expect(output).toContain("Uploaded vue 1.0.1. Items: 2.");
		expect((await read("/r/react/kanban.json")).body.files).toEqual(["first 1.0.0"]);
		expect((await read("/r/vue/kanban.json?version=1.0.1")).body.files).toEqual(["first 1.0.1"]);
		expect((await read("/r/vue/kanban.json?version=1.0.0")).status).toBe(409);
		// The list of a framework's items is shadcn's, and no item.
		expect((await read("/r/react/index.json")).status).toBe(404);
		expect(listOf("react")).toEqual([
			{ version: "1.0.0", uploadedAt: expect.any(String), items: ["data-table", "kanban"] },
		]);
	});

	it("adds a version beside the one there, which stays as it was", async () => {
		const before = stored("r/react/1.0.0/kanban.json");
		const [first] = listOf("react");
		const { status, output } = endpoint.upload(built({ react: "1.1.0" }, "second"));
		expect(status, output).toBe(0);
		expect(stored("r/react/1.0.0/kanban.json")).toBe(before);
		expect(listOf("react")).toEqual([first, expect.objectContaining({ version: "1.1.0" })]);
		expect((await read("/r/react/kanban.json")).body.files).toEqual(["second 1.1.0"]);
		expect((await read("/r/react/kanban.json?version=1.0.0")).body.files).toEqual(["first 1.0.0"]);
	});

	it("runs again on the same files, and keeps the date they were first uploaded", () => {
		const before = listOf("react");
		const { status, output } = endpoint.upload(built({ react: "1.1.0" }, "second"));
		expect(status, output).toBe(0);
		expect(output).toContain("react 1.1.0 is already there.");
		expect(listOf("react")).toEqual(before);
	});

	it.each([
		[
			"a changed item",
			() => built({ react: "1.1.0", solid: "1.0.0" }, "changed"),
			/data-table, kanban/,
		],
		[
			"one item more",
			() => built({ react: "1.1.0", solid: "1.0.0" }, "second", ["data-table", "kanban", "tree"]),
			/a different tree\./,
		],
		[
			"one item fewer",
			() => built({ react: "1.1.0", solid: "1.0.0" }, "second", ["data-table"]),
			/a different kanban\./,
		],
	])("refuses %s for a version that's there, and then writes nothing", (_name, folder, changed) => {
		const before = [listOf("react"), stored("r/react/1.1.0/kanban.json")];
		const { status, output } = endpoint.upload(folder());
		expect(status).toBe(1);
		expect(output).toMatch(/The local bucket already has react 1\.1\.0, with a different/);
		expect(output).toMatch(changed);
		expect(output).toContain("An uploaded version never changes, so release a new one.");
		expect(output).not.toMatch(/\n {4}at /);
		expect([listOf("react"), stored("r/react/1.1.0/kanban.json")]).toEqual(before);
		// The framework beside it had a new version, and none of it went in.
		expect(stored("r/solid/releases.json")).toBeUndefined();
		expect(stored("r/solid/1.0.0/kanban.json")).toBeUndefined();
	});

	it("writes over what an upload that stopped halfway left, since no list named it", async () => {
		const half = join(temporaryFolder(), "half.json");
		writeFiles(join(half, ".."), { "half.json": '{"name":"kanban","files":["half"]}' });
		const put = spawnSync(
			join(ENDPOINT, "node_modules/.bin/wrangler"),
			[
				"r2",
				"object",
				"put",
				"inkline-pro/r/react/1.2.0/kanban.json",
				"--file",
				half,
				"--local",
			].concat("--persist-to", endpoint.state),
			{ cwd: ENDPOINT, encoding: "utf8" },
		);
		expect(put.status, put.stderr).toBe(0);
		expect(stored("r/react/1.2.0/kanban.json")).toContain("half");
		const { status, output } = endpoint.upload(built({ react: "1.2.0" }, "whole"));
		expect(status, output).toBe(0);
		expect((await read("/r/react/kanban.json?version=1.2.0")).body.files).toEqual(["whole 1.2.0"]);
	});

	it("refuses a folder it can't upload whole, and then writes nothing", () => {
		const badVersion = built({ react: "2.0.0", qwik: "2.0" });
		const noVersion = built({ react: "2.0.0", qwik: "2.0.0" });
		writeFiles(noVersion, { "qwik/package.json": "{}" });
		const noManifest = built({ react: "2.0.0" });
		writeFiles(noManifest, { "components/dist/registry/qwik/kanban.json": '{"name":"kanban"}' });
		const badItem = built({ react: "2.0.0" });
		writeFiles(badItem, { "components/dist/registry/react/broken.json": "{" });
		const misnamed = built({ react: "2.0.0" });
		writeFiles(misnamed, { "components/dist/registry/react/tree.json": '{"name":"kanban"}' });
		const notAnItem = built({ react: "2.0.0" });
		writeFiles(notAnItem, { "components/dist/registry/react/tree.json": "null" });
		const badName = built({ react: "2.0.0" });
		writeFiles(badName, {
			"components/dist/registry/react/Tree_View.json": '{"name":"Tree_View"}',
		});
		const noItems = built({ react: "2.0.0" }, "first", []);
		const cases = [
			[badVersion, /qwik\/package\.json has no version like 1\.2\.0/],
			[noVersion, /qwik\/package\.json has no version like 1\.2\.0/],
			[noManifest, /qwik\/package\.json isn't JSON/],
			[badItem, /broken\.json isn't JSON/],
			[misnamed, /tree\.json isn't the item "tree"/],
			[notAnItem, /tree\.json isn't the item "tree"/],
			[badName, /serves no item named like .*Tree_View\.json/],
			[noItems, /registry\/react has no items/],
			[
				temporaryFolder(),
				/has no items\. Build them first: pnpm --filter @inkline-pro\/components build/,
			],
		] as const;
		for (const [folder, message] of cases) {
			const { status, output } = endpoint.upload(folder);
			expect(status, output).toBe(1);
			expect(output).toMatch(message);
			expect(output).not.toMatch(/\n {4}at /);
		}
		expect(listOf("react").map(({ version }) => version)).toEqual(["1.0.0", "1.1.0", "1.2.0"]);
		expect(stored("r/qwik/releases.json")).toBeUndefined();
	});

	it("takes no live bucket with a local folder, and no option it doesn't know", () => {
		for (const args of [["--live", "--persist-to", endpoint.state], ["--unknown"], ["folder"]]) {
			const { status, stderr } = spawnSync(
				process.execPath,
				[join(ENDPOINT, "scripts/release.ts"), ...args],
				{ encoding: "utf8" },
			);
			expect(status, args.join(" ")).toBe(1);
			expect(stderr).not.toMatch(/\n {4}at /);
		}
	});
});
