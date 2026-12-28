import { deepStrictEqual, match, strictEqual } from "node:assert";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { test } from "node:test";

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
 * call, and FAKE_RENAMED and FAKE_FAILS make it behave like a Wrangler that renamed the variable, and
 * like a deploy that fails.
 */
const FAKE_NPX = `#!${process.execPath}
const { appendFileSync, readFileSync } = require("node:fs");
const args = process.argv.slice(2);
const { env } = process;
const dry = args.includes("--dry-run");
const configured = JSON.parse(readFileSync(args[args.indexOf("-c") + 1], "utf8")).name;
const worker = env.FAKE_RENAMED || env.WRANGLER_CI_OVERRIDE_NAME || configured;
appendFileSync(env.FAKE_LOG, JSON.stringify({ worker, dry, command: args.slice(0, 3).join(" "), tag: env.WRANGLER_CI_MATCH_TAG }) + "\\n");
if (!dry && configured === env.FAKE_FAILS) process.exit(3);
appendFileSync(env.WRANGLER_OUTPUT_FILE_PATH, JSON.stringify({ type: "wrangler-session" }) + "\\n" + JSON.stringify({ type: "deploy", worker_name: worker }) + "\\n");
`;

interface Call {
	worker: string;
	dry: boolean;
	command: string;
	tag?: string;
}

/** Runs the script as the `inkline-preview` Workers Build does, with the stand-in for `npx`. */
function run(flags: Array<string>, env: Record<string, string> = {}) {
	const dir = mkdtempSync(join(tmpdir(), "inkline-preview-deploy-test-"));
	try {
		const log = join(dir, "calls.ndjson");
		writeFileSync(log, "");
		writeFileSync(join(dir, "npx"), FAKE_NPX, { mode: 0o755 });
		const { status, stderr } = spawnSync(
			process.execPath,
			[join(ROOT, "scripts/preview-deploy.ts"), ...flags],
			{
				encoding: "utf8",
				env: {
					...process.env,
					PATH: `${dir}${delimiter}${process.env.PATH}`,
					FAKE_LOG: log,
					WRANGLER_CI_OVERRIDE_NAME: "inkline-preview",
					WRANGLER_CI_MATCH_TAG: "full-preview-tag",
					...env,
				},
			},
		);
		const calls = readFileSync(log, "utf8")
			.split("\n")
			.filter(Boolean)
			.map((line) => JSON.parse(line) as Call);
		return { status, stderr, calls };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

const workers = (calls: Array<Call>) => calls.map(({ worker }) => worker);

await test("deploys each site to its own Worker, the full preview last, after a dry run of all", () => {
	const { status, stderr, calls } = run([]);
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

await test("keeps the build's Worker tag for the full preview only", () => {
	const { calls } = run(["--dry-run"]);
	deepStrictEqual(
		calls.filter(({ tag }) => tag !== undefined).map(({ worker }) => worker),
		["inkline-preview"],
	);
});

await test("deploys nothing with --dry-run", () => {
	const { status, calls } = run(["--dry-run"]);
	strictEqual(status, 0);
	deepStrictEqual(workers(calls), WORKERS);
	strictEqual(
		calls.every(({ dry }) => dry),
		true,
	);
});

await test("deploys nothing when a site would reach another Worker", () => {
	const { status, stderr, calls } = run([], { FAKE_RENAMED: "inkline-preview" });
	strictEqual(status, 1);
	match(stderr, /react\/wrangler\.json deploys to inkline-preview, not to inkline-preview-react/);
	deepStrictEqual(
		calls.map(({ dry }) => dry),
		[true],
	);
});

await test("stops at the first deploy that fails", () => {
	const { status, stderr, calls } = run([], { FAKE_FAILS: "inkline-preview-vue" });
	strictEqual(status, 1);
	match(stderr, /Deploying inkline-preview-vue failed: exit code 3/);
	deepStrictEqual(workers(calls.filter(({ dry }) => !dry)), WORKERS.slice(0, 2));
});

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
