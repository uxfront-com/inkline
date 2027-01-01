/** Cloudflare's command line, run on the endpoint's bucket, local or live. */
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const ENDPOINT = resolve(import.meta.dirname, "..");
/** The bucket's name, local and live, as `wrangler.json` has it. */
export const BUCKET = "inkline-pro";
const MAX_OUTPUT = 256 * 1024 * 1024;

/** An error whose message the reader sees. Any other one is a bug, and prints its stack. */
export class Failure extends Error {
	readonly code = "ERR_FAILURE";
}

/** The options that say which bucket a command uses. */
export const PLACE_OPTIONS = {
	live: { type: "boolean", default: false },
	"persist-to": { type: "string" },
} as const;

export interface Place {
	name: "live" | "local";
	/** The options that pick it, as wrangler takes them. */
	args: Array<string>;
}

export function placeOf(options: { live: boolean; "persist-to"?: string }): Place {
	const folder = options["persist-to"];
	if (!options.live) {
		const persisted = folder === undefined ? [] : ["--persist-to", resolve(folder)];
		return { name: "local", args: ["--local", ...persisted] };
	}
	if (folder !== undefined) {
		throw new Failure("--persist-to is for the local state. Leave it out with --live.");
	}
	return { name: "live", args: ["--remote"] };
}

/** Runs wrangler, and returns its exit code and what it printed. */
export function tryWrangler(args: Array<string>): { status: number | null; output: string } {
	const { error, status, stdout, stderr } = spawnSync(
		resolve(ENDPOINT, "node_modules/.bin/wrangler"),
		args,
		{
			cwd: ENDPOINT,
			encoding: "utf8",
			env: { ...process.env, WRANGLER_HIDE_BANNER: "true" },
			maxBuffer: MAX_OUTPUT,
		},
	);
	if (error) {
		throw new Failure(`Can't run wrangler: ${error.message}. Run \`pnpm install\` first.`);
	}
	return { status, output: status === 0 ? stdout : `${stdout}${stderr}` };
}

/** Runs wrangler, and returns what it printed. It fails when wrangler does. */
export function wrangler(args: Array<string>): string {
	const { status, output } = tryWrangler(args);
	if (status !== 0) {
		throw new Failure(`wrangler ${args.slice(0, 3).join(" ")} failed:\n${output.trim()}`);
	}
	return output;
}

/** Runs a command, and prints a `Failure` without its stack. */
export async function main(command: () => Promise<void> | void): Promise<void> {
	try {
		await command();
	} catch (error) {
		const { code = "", message } = error as NodeJS.ErrnoException;
		if (code !== "ERR_FAILURE" && !code.startsWith("ERR_PARSE_ARGS")) {
			throw error;
		}
		console.error(message);
		process.exitCode = 1;
	}
}
