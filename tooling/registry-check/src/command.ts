/** The `inkline` command, packed as a release ships it, and what its `add` has to leave behind. */
import { execFile } from "node:child_process";
import { join } from "node:path";

import { COMMAND_TIMEOUT, ENV, readJson } from "@inkline/package-check/project";

import { pack } from "./npm.ts";
import { run } from "./run.ts";
import { differences, readTree } from "./tree.ts";

export interface RegistryItem {
	name: string;
	dependencies: Array<string>;
	files: Array<{ target: string; content: string }>;
}

interface Result {
	/** The exit code, or why there's none. */
	status: number | string;
	stdout: string;
	stderr: string;
}

/**
 * Runs the packed command in a folder, with no license key unless `env` has one. It never throws,
 * since each exit code means something.
 */
export type Inkline = (
	args: Array<string>,
	cwd: string,
	env?: NodeJS.ProcessEnv,
) => Promise<Result>;

/** Packs `tooling/cli` into a folder and unpacks it there. It has no dependencies to install. */
export async function packCommand(work: string): Promise<Inkline> {
	const { tarball } = await pack("tooling/cli", work);
	await run("tar", ["-xzf", tarball, "-C", work], work);
	const dir = join(work, "package");
	const { bin } = readJson<{ bin: { inkline: string } }>(join(dir, "package.json"));
	return (args, cwd, env = ENV) =>
		new Promise((resolve) => {
			const command = [join(dir, bin.inkline), ...args];
			const options = { cwd, env, timeout: COMMAND_TIMEOUT };
			execFile(process.execPath, command, options, (error, stdout, stderr) => {
				resolve({ status: error ? (error.code ?? error.message) : 0, stdout, stderr });
			});
		});
}

/**
 * Runs `inkline add <name>` in a folder of `project`, then `inkline diff <name>`. The item's files
 * have to land in `project` byte for byte, with no other file of `root` changed.
 */
export async function addItem(
	inkline: Inkline,
	item: RegistryItem,
	{
		root,
		project = "",
		cwd = "",
		env,
	}: { root: string; project?: string; cwd?: string; env?: NodeJS.ProcessEnv },
): Promise<{ stdout: string; problems: Array<string> }> {
	const expected = readTree(root);
	for (const { target, content } of item.files) {
		expected.set(join(project, target), Buffer.from(content));
	}
	const added = await inkline(["add", item.name], join(root, project, cwd), env);
	const problems = differences(expected, readTree(root)).map(
		(path) => `after \`inkline add ${item.name}\`, ${path} isn't what the item or the project had`,
	);
	if (added.status !== 0) {
		problems.push(`\`inkline add ${item.name}\` ${describe(added)}`);
	}
	const compared = await inkline(["diff", item.name], join(root, project, cwd), env);
	if (compared.status !== 0) {
		problems.push(`\`inkline diff ${item.name}\`, right after the add, ${describe(compared)}`);
	}
	return { stdout: added.stdout, problems };
}

export function describe({ status, stdout, stderr }: Result): string {
	return `exited with ${status}:\n${stdout}${stderr}`;
}
