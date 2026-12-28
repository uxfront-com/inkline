/**
 * Deploys the eight preview sites `preview:build` writes, each to the Worker its `wrangler.json`
 * names: the seven frameworks' first, then the full preview, `inkline-preview`. The `inkline-preview`
 * Workers Build runs it as its deploy command, so one build updates every preview.
 *
 * `preview:build` composes the full preview by path, from copies of the seven, which is what a pull
 * request and CI keep. Once the seven are live, this composes it again by URL, so
 * https://preview.inkline.io shows what each framework's site has deployed each time it loads.
 *
 * A Workers Build sets `WRANGLER_CI_OVERRIDE_NAME` and `WRANGLER_CI_MATCH_TAG`, which send every
 * deploy to the build's own Worker. The frameworks' deploys run without them, or React's site would
 * replace the full preview. Wrangler doesn't document either one, so a dry run of all eight comes
 * first and checks the Worker each would reach, before anything deploys.
 *
 * `pnpm --filter @inkline/components preview:deploy --dry-run` stops after the dry run, which also
 * checks that the full preview will be able to read and drive each framework's site. The other flags
 * are for the tests.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout } from "node:timers/promises";
import { parseArgs } from "node:util";

import { buildPreview } from "@unframework.dev/visual";

import { FRAMEWORKS } from "./api-report.ts";
import { ROOT } from "./recipes.ts";

const FULL_PREVIEW = "inkline-preview";
const FULL_PREVIEW_ORIGIN = "https://preview.inkline.io";

/** Each framework's site, with its name in place of `{framework}`. */
const FRAMEWORK_URL = "https://{framework}.preview.inkline.io/";

/** How long a deploy gets to reach every location, and how often to look meanwhile. */
const RETRY_SECONDS = 60;
const RETRIES = 6;

/** The rule in a site's `_headers` that lets any page read its index. */
const INDEX_HEADER_RULE =
	/^\/preview\.json\n(?:[ \t]+.*\n)*?[ \t]+Access-Control-Allow-Origin: \*$/m;

/** What ties a Workers Build's deploys to its own Worker. */
const BUILD_WORKER_VARIABLES = ["WRANGLER_CI_OVERRIDE_NAME", "WRANGLER_CI_MATCH_TAG"];

interface Site {
	worker: string;
	/** Its Wrangler config, from `ui/components`. */
	config: string;
	env: NodeJS.ProcessEnv;
}

const FULL_SITE: Site = { worker: FULL_PREVIEW, config: "wrangler.json", env: process.env };

function frameworkSites(): Array<Site> {
	const frameworkEnv = { ...process.env };
	for (const name of BUILD_WORKER_VARIABLES) {
		delete frameworkEnv[name];
	}
	return FRAMEWORKS.map((framework) => ({
		worker: `${FULL_PREVIEW}-${framework}`,
		config: `../${framework}/wrangler.json`,
		env: frameworkEnv,
	}));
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

/** Throws unless the full preview could read each framework's site in `folder`, and drive its frames. */
function checkFrameworkSites(folder: string): void {
	const problems = FRAMEWORKS.flatMap((framework) => {
		const site = `preview-${framework}`;
		const indexFile = join(folder, site, "preview.json");
		if (!existsSync(indexFile)) {
			return [`${site} has no preview.json: run preview:build first`];
		}
		const headersFile = join(folder, site, "_headers");
		const headers = existsSync(headersFile) ? readFileSync(headersFile, "utf8") : "";
		const { shells } = JSON.parse(readFileSync(indexFile, "utf8")) as { shells: Array<string> };
		return [
			...(INDEX_HEADER_RULE.test(headers)
				? []
				: [`${site}/_headers doesn't send Access-Control-Allow-Origin: * with /preview.json`]),
			...(shells.includes(FULL_PREVIEW_ORIGIN)
				? []
				: [`${site}/preview.json doesn't list ${FULL_PREVIEW_ORIGIN} in its shells`]),
		];
	});
	if (problems.length > 0) {
		throw new Error(problems.join("\n"));
	}
}

interface Composed {
	/** Whether the full preview was written, which takes one framework's site that can be used. */
	written: boolean;
	/** Why a page can't use a framework's site, one sentence each. */
	problems: Array<string>;
}

/** Composes the full preview in `out` from the frameworks' sites by URL, and copies none of them. */
async function composeByUrl(url: string, out: string): Promise<Composed> {
	try {
		const { unavailable, warnings } = await buildPreview({
			root: ROOT,
			out,
			referencesOnly: true,
			references: Object.fromEntries(
				FRAMEWORKS.map((framework) => [framework, url.replace("{framework}", framework)]),
			),
		});
		return { written: true, problems: [...unavailable.map(({ message }) => message), ...warnings] };
	} catch (error) {
		return { written: false, problems: [(error as Error).message] };
	}
}

/** Composes until every framework's site can be used, or until `seconds` have passed. */
async function composeOnceLive(url: string, out: string, seconds: number): Promise<Composed> {
	const deadline = Date.now() + seconds * 1000;
	const delay = (seconds * 1000) / RETRIES;
	let composed = await composeByUrl(url, out);
	while (composed.problems.length > 0 && Date.now() + delay <= deadline) {
		await setTimeout(delay);
		composed = await composeByUrl(url, out);
	}
	return composed;
}

// ---------------------------------------------------------------------------------------------------
// Command line

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
	const { values } = parseArgs({
		options: {
			"dry-run": { type: "boolean", default: false },
			folder: { type: "string", default: ROOT },
			"framework-url": { type: "string", default: FRAMEWORK_URL },
			"retry-seconds": { type: "string", default: String(RETRY_SECONDS) },
		},
	});
	const outputDir = mkdtempSync(join(tmpdir(), "inkline-preview-deploy-"));
	const run = (site: Site, done: string, flags: Array<string>) => {
		deploy(site, join(outputDir, `${done}-${site.worker}.ndjson`), flags);
		console.log(`${done} ${site.worker}`);
	};
	try {
		checkFrameworkSites(values.folder);
		for (const site of [...frameworkSites(), FULL_SITE]) {
			run(site, "checked", ["--dry-run"]);
		}
		if (!values["dry-run"]) {
			for (const site of frameworkSites()) {
				run(site, "deployed", []);
			}
			const { written, problems } = await composeOnceLive(
				values["framework-url"],
				join(values.folder, "preview"),
				Number(values["retry-seconds"]),
			);
			// One framework's site that can't be used doesn't hold back the others, but fails the build.
			if (written) {
				run(FULL_SITE, "deployed", []);
			}
			if (problems.length > 0) {
				throw new Error(problems.join("\n"));
			}
		}
	} catch (error) {
		console.error((error as Error).message);
		process.exitCode = 1;
	} finally {
		rmSync(outputDir, { recursive: true, force: true });
	}
}
