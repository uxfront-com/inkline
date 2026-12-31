/**
 * What a check that builds a fresh project outside the workspace shares with the others: the
 * environment its commands run in, and the workspace's versions and supply-chain guard.
 */
import { readFileSync } from "node:fs";
import { delimiter, join, relative, resolve } from "node:path";

import { parse } from "yaml";

export const ROOT = resolve(import.meta.dirname, "../../..");
/**
 * The environment the fresh projects run in: without the workspace's folders a workspace script adds
 * to `PATH`, like its `node_modules/.bin`, so a command resolves only from the project it runs in. No
 * check needs a license key, so a machine that has one leaves it out.
 */
export const ENV = {
	...process.env,
	PATH: (process.env.PATH ?? "")
		.split(delimiter)
		.filter((dir) => dir !== "" && relative(ROOT, resolve(dir)).startsWith(".."))
		.join(delimiter),
	INKLINE_PRO_KEY: undefined,
};
/** How long one command, like an install or a build, may take before it counts as failed. */
export const COMMAND_TIMEOUT = 5 * 60 * 1000;

interface Workspace {
	catalog: Record<string, string>;
	catalogs: { ts6: { typescript: string } };
	minimumReleaseAgeExclude: Array<string>;
	allowBuilds: Record<string, boolean>;
}

export const workspace = parse(
	readFileSync(join(ROOT, "pnpm-workspace.yaml"), "utf8"),
) as Workspace;
export const { packageManager } = readJson<{ packageManager: string }>(join(ROOT, "package.json"));

export function readJson<T>(path: string): T {
	return JSON.parse(readFileSync(path, "utf8")) as T;
}

export function catalogVersion(key: string): string {
	const version = key === "ts6" ? workspace.catalogs.ts6.typescript : workspace.catalog[key];
	if (!version) {
		throw new Error(`pnpm-workspace.yaml has no catalog entry for ${key}`);
	}
	return version;
}

/** The error of a command that failed, with the end of what it printed. */
export function commandError(command: string, args: Array<string>, error: unknown): Error {
	// `execFileSync` gives the exit code as `status`, and the promise of `execFile` as `code`.
	const {
		status,
		code,
		stdout = "",
		stderr = "",
	} = error as {
		status?: number;
		code?: number | string;
		stdout?: string;
		stderr?: string;
	};
	const output = `${stdout}\n${stderr}`.trim().slice(-3000);
	return new Error(
		`\`${command} ${args.join(" ")}\` exited with ${status ?? code ?? (error as Error).message}:\n${output}`,
		{ cause: error },
	);
}
