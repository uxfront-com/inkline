/** The command can't run, or a write failed. The message says why, and it's all the reader sees. */
export class CommandError extends Error {}

export function fail(message: string): never {
	throw new CommandError(message);
}
