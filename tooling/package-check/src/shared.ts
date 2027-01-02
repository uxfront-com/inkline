import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

/**
 * What a project that installed `@inkline/shared` can't load of the component drawings: each SVG
 * file in `drawings`, the package's source folder, and the stylesheet with their colors.
 */
export function drawingProblems(project: string, drawings: string): Array<string> {
	const { resolve } = createRequire(join(project, "package.json"));
	const files = readdirSync(drawings).filter((file) => file.endsWith(".svg"));
	if (files.length === 0) {
		return [`${drawings} holds no drawing`];
	}
	return ["drawings.css", ...files.map((file) => `drawings/${file}`)].flatMap((subpath) => {
		const specifier = `@inkline/shared/${subpath}`;
		try {
			resolve(specifier);
			return [];
		} catch (error) {
			return [`${specifier}: ${(error as Error).message}`];
		}
	});
}
