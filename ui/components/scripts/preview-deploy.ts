/**
 * Deploys the eight preview sites `preview:build` writes, each to the Worker its `wrangler.json`
 * names: the seven frameworks' first, then the full preview, `inkline-preview`. The `inkline-preview`
 * Workers Build runs it as its deploy command, so one build updates every preview.
 *
 * A Workers Build sets `WRANGLER_CI_OVERRIDE_NAME` and `WRANGLER_CI_MATCH_TAG`, which send every
 * deploy to the build's own Worker. The frameworks' deploys run without them, or React's site would
 * replace the full preview. Wrangler doesn't document either one, so a dry run of all eight comes
 * first and checks the Worker each would reach, before anything deploys.
 *
 * `pnpm --filter @inkline/components preview:deploy --dry-run` stops after the dry run.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

import { FRAMEWORKS } from "./api-report.ts";
import { ROOT } from "./recipes.ts";

const FULL_PREVIEW = "inkline-preview";

/** What ties a Workers Build's deploys to its own Worker. */
const BUILD_WORKER_VARIABLES = ["WRANGLER_CI_OVERRIDE_NAME", "WRANGLER_CI_MATCH_TAG"];

interface Site {
	worker: string;
	/** Its Wrangler config, from `ui/components`. */
	config: string;
	env: NodeJS.ProcessEnv;
}

function sites(): Array<Site> {
	const frameworkEnv = { ...process.env };
	for (const name of BUILD_WORKER_VARIABLES) {
		delete frameworkEnv[name];
	}
	return [
		...FRAMEWORKS.map((framework) => ({
			worker: `${FULL_PREVIEW}-${framework}`,
			config: `../${framework}/wrangler.json`,
			env: frameworkEnv,
		})),
		{ worker: FULL_PREVIEW, config: "wrangler.json", env: process.env },
	];
}

/** Runs `wrangler deploy` for a site, and throws unless it reached the site's own Worker. */
function deploy({ worker, config, env }: Site, outputFile: string, flags: Array<string>): void {
	const { status, signal, error } = spawnSync(
		"npx",
		["--yes", "wrangler", "deploy", "-c", config, ...flags],
		{
			cwd: ROOT,
			env: { ...env, WRANGLER_OUTPUT_FILE_PATH: outputFile },
			stdio: "inherit",
		},
	);
	if (error || status !== 0) {
		const reason = error?.message ?? (signal ? `signal ${signal}` : `exit code ${status}`);
		throw new Error(`Deploying ${worker} failed: ${reason}`);
	}
	const reached = deployedWorker(outputFile);
	if (reached !== worker) {
		throw new Error(`${config} deploys to ${reached ?? "no Worker"}, not to ${worker}`);
	}
}

/** The Worker that Wrangler's output file, one JSON entry a line, says it deployed to. */
function deployedWorker(outputFile: string): string | undefined {
	if (!existsSync(outputFile)) {
		return undefined;
	}
	return readFileSync(outputFile, "utf8")
		.split("\n")
		.filter(Boolean)
		.map((line) => JSON.parse(line) as { type: string; worker_name?: string })
		.find(({ type }) => type === "deploy")?.worker_name;
}

// ---------------------------------------------------------------------------------------------------
// Command line

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
	const { values } = parseArgs({ options: { "dry-run": { type: "boolean", default: false } } });
	const outputDir = mkdtempSync(join(tmpdir(), "inkline-preview-deploy-"));
	try {
		for (const flags of values["dry-run"] ? [["--dry-run"]] : [["--dry-run"], []]) {
			const run = flags.length > 0 ? "checked" : "deployed";
			for (const site of sites()) {
				deploy(site, join(outputDir, `${run}-${site.worker}.ndjson`), flags);
				console.log(`${run} ${site.worker}`);
			}
		}
	} catch (error) {
		console.error((error as Error).message);
		process.exitCode = 1;
	} finally {
		rmSync(outputDir, { recursive: true, force: true });
	}
}
