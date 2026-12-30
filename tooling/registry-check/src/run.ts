import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { COMMAND_TIMEOUT, commandError, ENV } from "@inkline/package-check/project";

/** Runs a command and returns what it printed. It's asynchronous, so the registry can answer it. */
export async function run(
	command: string,
	args: Array<string>,
	cwd: string,
	env: NodeJS.ProcessEnv = ENV,
): Promise<string> {
	try {
		const { stdout } = await promisify(execFile)(command, args, {
			cwd,
			env,
			timeout: COMMAND_TIMEOUT,
			maxBuffer: 64 * 1024 * 1024,
		});
		return stdout;
	} catch (error) {
		throw commandError(command, args, error);
	}
}

/** Everything a command printed before `run` failed, where the error's message holds only the end. */
export function wholeOutput(error: Error): string {
	const { stdout = "", stderr = "" } = error.cause as { stdout?: string; stderr?: string };
	return `${stdout}\n${stderr}`;
}
