import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Whether a framework package exports a look. Inkline Pro's export the behavior alone. */
export function hasStyled(dir: string): boolean {
	const { exports } = JSON.parse(readFileSync(resolve(dir, "package.json"), "utf8")) as {
		exports: { "./styled"?: object };
	};
	return exports["./styled"] !== undefined;
}

/**
 * The entries of a framework package, from its own folder: `index`, and `styled` where it has a look.
 * `from` is the folder of the files, and `extension` theirs.
 */
export function entries(dir: string, from: string, extension = ".ts"): Record<string, string> {
	return Object.fromEntries(
		["index", ...(hasStyled(dir) ? ["styled"] : [])].map((name) => [
			name,
			`${from}/${name}${extension}`,
		]),
	);
}
