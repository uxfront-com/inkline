/**
 * What a packed `@inkline-pro/<framework>` may hold: the behavior of the paid components, with the
 * license in `pro/LICENSE`. Their look is what a license key opens, through the registry, so a
 * tarball with any of it would give it away.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

import type { Exports } from "./exports.ts";
import { readJson } from "./project.ts";

const EXPECTED_EXPORTS = [".", "./package.json"];
const EXPECTED_LICENSE = "SEE LICENSE IN LICENSE";
/** A component's name, like `IDataTable` or `IDataTableBase`. */
const COMPONENT = /\bI[A-Z][a-z]\w*/g;
/** What's in the name of a component with no look, or of its slot's directive. */
const BASE = /Base(?=[A-Z_]|$)/;
const STYLESHEET = /\.(?:css|scss|sass|less|styl)$/;
/** The folder a component's look is built in, as `styled/IDataTable.astro` is. */
const LOOK_FOLDER = /(?:^|[\\/])styled[\\/]/;
/** The styles a component's file can hold itself. */
const STYLE_BLOCK = /<style[\s>]/;
const RECIPE_FILE = /^(?:recipes|styleframe)\.|\.styleframe\./;
/** What a recipe, or a component that wears one, imports. */
const RECIPE_IMPORT = /["'](?:virtual:styleframe|@styleframe\/)/;
/** The `type` of an item, a file or a registry in shadcn's format, escaped or not. */
const REGISTRY_TYPE = /\\?["']registry:[a-z]+\\?["']|ui\.shadcn\.com\/schema\/registry/;

/** What's wrong with a Pro tarball's files, unpacked in `root`, given the text of `pro/LICENSE`. */
export function proProblems(root: string, license: string): Array<string> {
	const problems: Array<string> = [];
	const manifest = readJson<{ license?: string; exports?: Record<string, Exports> }>(
		join(root, "package.json"),
	);
	const file = join(root, "LICENSE");
	if (!existsSync(file) || readFileSync(file, "utf8") !== license) {
		problems.push("LICENSE isn't the text of pro/LICENSE");
	}
	if (manifest.license !== EXPECTED_LICENSE) {
		problems.push(`license is ${JSON.stringify(manifest.license)}, not "${EXPECTED_LICENSE}"`);
	}
	const keys = Object.keys(manifest.exports ?? {});
	if (keys.join() !== EXPECTED_EXPORTS.join()) {
		problems.push(`exports has ${keys.join(", ")}, not ${EXPECTED_EXPORTS.join(", ")}`);
	}
	for (const path of readdirSync(root, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => join(entry.parentPath, entry.name))
		.sort()) {
		problems.push(...lookProblems(readFileSync(path, "utf8"), path.slice(root.length + 1)));
	}
	return problems;
}

/** What one file holds of a component's look. */
function lookProblems(source: string, path: string): Array<string> {
	const problems: Array<string> = [];
	if (STYLESHEET.test(path)) {
		problems.push(`${path} is a stylesheet`);
	}
	if (LOOK_FOLDER.test(path)) {
		problems.push(`${path} is in a folder of looks`);
	}
	if (STYLE_BLOCK.test(source)) {
		problems.push(`${path} holds a style block`);
	}
	if (RECIPE_FILE.test(basename(path)) || RECIPE_IMPORT.test(source)) {
		problems.push(`${path} holds a recipe`);
	}
	if (REGISTRY_TYPE.test(source)) {
		problems.push(`${path} holds a registry item`);
	}
	const names = Array.from(source.matchAll(COMPONENT), ([name]) => name);
	const styled = new Set(names.filter((name) => !BASE.test(name)));
	if (styled.size > 0) {
		problems.push(
			`${path} names ${[...styled].join(", ")}, and a component with no look has \`Base\` in its name`,
		);
	}
	return problems;
}
