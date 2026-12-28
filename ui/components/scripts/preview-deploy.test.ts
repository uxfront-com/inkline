import { deepStrictEqual, doesNotMatch, match, strictEqual } from "node:assert";
import { execFile } from "node:child_process";
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { test } from "node:test";

import type { Framework } from "./api-report.ts";
import { FRAMEWORKS } from "./api-report.ts";
import { ROOT } from "./recipes.ts";

const WORKERS = [
	"inkline-preview-react",
	"inkline-preview-vue",
	"inkline-preview-svelte",
	"inkline-preview-solid",
	"inkline-preview-angular",
	"inkline-preview-qwik",
	"inkline-preview-astro",
	"inkline-preview",
];

/**
 * A stand-in for `npx`, so nothing deploys. Like Wrangler, it takes the Worker's name from
 * `WRANGLER_CI_OVERRIDE_NAME`, then from the config, and writes it to the output file. It logs each
 * call, with the full preview's page as it is then, and FAKE_RENAMED and FAKE_FAILS make it behave like a Wrangler that renamed the variable, and
 * like a deploy that fails.
 */
const FAKE_NPX = `#!${process.execPath}
const { appendFileSync, existsSync, readFileSync } = require("node:fs");
const args = process.argv.slice(2);
const { env } = process;
const dry = args.includes("--dry-run");
const configured = JSON.parse(readFileSync(args[args.indexOf("-c") + 1], "utf8")).name;
const worker = env.FAKE_RENAMED || env.WRANGLER_CI_OVERRIDE_NAME || configured;
const page = existsSync(env.FAKE_PAGE) ? readFileSync(env.FAKE_PAGE, "utf8") : "";
appendFileSync(env.FAKE_LOG, JSON.stringify({ worker, dry, page, command: args.slice(0, 3).join(" "), tag: env.WRANGLER_CI_MATCH_TAG }) + "\\n");
if (!dry && configured === env.FAKE_FAILS) process.exit(3);
appendFileSync(env.WRANGLER_OUTPUT_FILE_PATH, JSON.stringify({ type: "wrangler-session" }) + "\\n" + JSON.stringify({ type: "deploy", worker_name: worker }) + "\\n");
`;

interface Call {
	worker: string;
	dry: boolean;
	command: string;
	/** The full preview's `index.html` when the call ran. */
	page: string;
	tag?: string;
}

/** An index like the one a framework's preview publishes, with one example. */
const index = (framework: Framework, shells: Array<string>) =>
	JSON.stringify({
		version: 1,
		shells,
		targets: [{ target: framework, frame: `${framework}/frame.html` }],
		examples: [
			{ key: "example:Button", id: "Button", category: [], title: "Button", controls: [] },
		],
		components: [],
	});

/** How a framework's live site answers for its index: its status, and whether it sends the header. */
interface Answer {
	status: number;
	header: boolean;
}

interface Setup {
	env?: Record<string, string>;
	/** How a framework's live site answers its nth request, from 0. Well, by default. */
	answer?: (framework: Framework, request: number) => Partial<Answer>;
	/** Changes the built sites, in this folder, before the script runs. */
	change?: (folder: string) => void;
	retrySeconds?: number;
}

/** Serves each framework's index at `/<framework>/preview.json`, as its live site would. */
async function serve(answer: NonNullable<Setup["answer"]>) {
	const requests: Array<string> = [];
	const server = createServer((request, response) => {
		const framework = request.url?.split("/")[1] as Framework;
		const nth = requests.filter((name) => name === framework).length;
		requests.push(framework);
		const { status = 200, header = true } = answer(framework, nth);
		response.writeHead(status, header ? { "Access-Control-Allow-Origin": "*" } : {});
		response.end(index(framework, []));
	});
	await new Promise<void>((listening) => {
		server.listen(0, "127.0.0.1", listening);
	});
	const { port } = server.address() as AddressInfo;
	return { server, requests, url: `http://127.0.0.1:${port}/{framework}/` };
}

/**
 * Runs the script as the `inkline-preview` Workers Build does, with the stand-in for `npx`, on seven
 * small sites in a folder of its own and a local server in place of their live addresses.
 */
async function run(
	flags: Array<string>,
	{ env = {}, answer = () => ({}), change, retrySeconds = 0 }: Setup = {},
) {
	const dir = mkdtempSync(join(tmpdir(), "inkline-preview-deploy-test-"));
	const { server, requests, url } = await serve(answer);
	try {
		const log = join(dir, "calls.ndjson");
		writeFileSync(log, "");
		writeFileSync(join(dir, "npx"), FAKE_NPX, { mode: 0o755 });
		for (const framework of FRAMEWORKS) {
			const site = join(dir, `preview-${framework}`);
			mkdirSync(site);
			copyFileSync(join(ROOT, "preview.headers"), join(site, "_headers"));
			writeFileSync(join(site, "preview.json"), index(framework, ["https://preview.inkline.io"]));
		}
		change?.(dir);
		const args = [
			join(ROOT, "scripts/preview-deploy.ts"),
			"--folder",
			dir,
			"--framework-url",
			url,
			"--retry-seconds",
			String(retrySeconds),
			...flags,
		];
		const scriptEnv = {
			...process.env,
			PATH: `${dir}${delimiter}${process.env.PATH}`,
			FAKE_LOG: log,
			FAKE_PAGE: join(dir, "preview/index.html"),
			WRANGLER_CI_OVERRIDE_NAME: "inkline-preview",
			WRANGLER_CI_MATCH_TAG: "full-preview-tag",
			...env,
		};
		// The server answers in this process, so the script can't run with `spawnSync`.
		const { status, stderr } = await new Promise<{ status: unknown; stderr: string }>((exit) => {
			execFile(process.execPath, args, { env: scriptEnv }, (error, _stdout, stderr) => {
				exit({ status: error ? error.code : 0, stderr });
			});
		});
		const calls = readFileSync(log, "utf8")
			.split("\n")
			.filter(Boolean)
			.map((line) => JSON.parse(line) as Call);
		const copied = existsSync(join(dir, "preview/references"));
		return { status, stderr, calls, requests, url, copied };
	} finally {
		server.close();
		rmSync(dir, { recursive: true, force: true });
	}
}

const workers = (calls: Array<Call>) => calls.map(({ worker }) => worker);

await test("deploys each site to its own Worker, the full preview last, after a dry run of all", async () => {
	const { status, stderr, calls } = await run([]);
	strictEqual(status, 0, stderr);
	deepStrictEqual(workers(calls.filter(({ dry }) => dry)), WORKERS);
	deepStrictEqual(workers(calls.filter(({ dry }) => !dry)), WORKERS);
	deepStrictEqual(
		calls.map(({ dry }) => dry),
		[...WORKERS.map(() => true), ...WORKERS.map(() => false)],
	);
	strictEqual(
		calls.every(({ command }) => command === "--yes wrangler deploy"),
		true,
	);
});

await test("keeps the build's Worker tag for the full preview only", async () => {
	const { calls } = await run(["--dry-run"]);
	deepStrictEqual(
		calls.filter(({ tag }) => tag !== undefined).map(({ worker }) => worker),
		["inkline-preview"],
	);
});

await test("deploys nothing with --dry-run", async () => {
	const { status, calls } = await run(["--dry-run"]);
	strictEqual(status, 0);
	deepStrictEqual(workers(calls), WORKERS);
	strictEqual(
		calls.every(({ dry }) => dry),
		true,
	);
});

await test("deploys nothing when a site would reach another Worker", async () => {
	const { status, stderr, calls } = await run([], { env: { FAKE_RENAMED: "inkline-preview" } });
	strictEqual(status, 1);
	match(stderr, /react\/wrangler\.json deploys to inkline-preview, not to inkline-preview-react/);
	deepStrictEqual(
		calls.map(({ dry }) => dry),
		[true],
	);
});

await test("stops at the first deploy that fails", async () => {
	const { status, stderr, calls } = await run([], { env: { FAKE_FAILS: "inkline-preview-vue" } });
	strictEqual(status, 1);
	match(stderr, /Deploying inkline-preview-vue failed: exit code 3/);
	deepStrictEqual(workers(calls.filter(({ dry }) => !dry)), WORKERS.slice(0, 2));
});

await test("composes the full preview by URL once the seven are live, and copies none", async () => {
	const { status, stderr, calls, url, copied } = await run([]);
	strictEqual(status, 0, stderr);
	const deploys = calls.filter(({ dry }) => !dry);
	deepStrictEqual(
		deploys.map(({ page }) => page !== ""),
		WORKERS.map((worker) => worker === "inkline-preview"),
	);
	for (const framework of FRAMEWORKS) {
		strictEqual(deploys.at(-1)?.page.includes(url.replace("{framework}", framework)), true);
	}
	strictEqual(copied, false);
});

await test("composes again until a site that was just deployed answers", async () => {
	const { status, stderr, calls, requests } = await run([], {
		answer: (framework, request) => ({ header: framework !== "vue" || request > 0 }),
		retrySeconds: 6,
	});
	strictEqual(status, 0, stderr);
	strictEqual(requests.filter((framework) => framework === "vue").length, 2);
	deepStrictEqual(workers(calls.filter(({ dry }) => !dry)), WORKERS);
});

const UNUSABLE: Array<[string, Partial<Answer>]> = [
	["is down", { status: 503 }],
	["sends no header", { header: false }],
];
for (const [problem, broken] of UNUSABLE) {
	await test(`deploys the full preview and fails when a site ${problem}`, async () => {
		const { status, stderr, calls } = await run([], {
			answer: (framework) => (framework === "vue" ? broken : {}),
		});
		strictEqual(status, 1);
		match(stderr, /The reference "vue"/);
		doesNotMatch(stderr, /The reference "react"/);
		deepStrictEqual(workers(calls.filter(({ dry }) => !dry)), WORKERS);
	});
}

await test("keeps the full preview as it was when no site can be used", async () => {
	const { status, stderr, calls } = await run([], { answer: () => ({ status: 503 }) });
	strictEqual(status, 1);
	match(stderr, /no reference can be used/);
	deepStrictEqual(workers(calls.filter(({ dry }) => !dry)), WORKERS.slice(0, -1));
});

const UNREADABLE: Array<[string, (folder: string) => void, RegExp]> = [
	[
		"has no header file",
		(folder) => rmSync(join(folder, "preview-vue/_headers")),
		/preview-vue\/_headers doesn't send Access-Control-Allow-Origin/,
	],
	[
		"sends the header with another file only",
		(folder) =>
			writeFileSync(
				join(folder, "preview-vue/_headers"),
				"/preview.json\n  X-Robots-Tag: noindex\n/other.json\n  Access-Control-Allow-Origin: *\n",
			),
		/preview-vue\/_headers doesn't send Access-Control-Allow-Origin/,
	],
	[
		"doesn't list the full preview in its shells",
		(folder) => writeFileSync(join(folder, "preview-vue/preview.json"), index("vue", [])),
		/preview-vue\/preview\.json doesn't list https:\/\/preview\.inkline\.io in its shells/,
	],
	[
		"isn't built",
		(folder) => rmSync(join(folder, "preview-vue"), { recursive: true }),
		/preview-vue has no preview\.json/,
	],
];
for (const [problem, change, message] of UNREADABLE) {
	await test(`fails the dry run when a site ${problem}`, async () => {
		const { status, stderr, calls } = await run(["--dry-run"], { change });
		strictEqual(status, 1);
		match(stderr, message);
		doesNotMatch(stderr, /preview-react/);
		deepStrictEqual(calls, []);
	});
}

await test("builds, combines and deploys the same frameworks", () => {
	const readJson = <T>(file: string) => JSON.parse(readFileSync(join(ROOT, file), "utf8")) as T;
	const { scripts } = readJson<{ scripts: Record<string, string> }>("package.json");
	const built = Object.keys(scripts).flatMap(
		(name) => /^preview:build:(.+)$/.exec(name)?.[1] ?? [],
	);
	const combined = [...(scripts["preview:combine"] ?? "").matchAll(/--reference (\S+)/g)].map(
		([, reference]) => reference,
	);
	deepStrictEqual(built, [...FRAMEWORKS]);
	deepStrictEqual(
		combined,
		FRAMEWORKS.map((framework) => `${framework}=preview-${framework}`),
	);
	for (const framework of FRAMEWORKS) {
		const { name, assets } = readJson<{ name: string; assets: { directory: string } }>(
			`../${framework}/wrangler.json`,
		);
		strictEqual(name, `inkline-preview-${framework}`);
		strictEqual(assets.directory, `../components/preview-${framework}`);
	}
});
