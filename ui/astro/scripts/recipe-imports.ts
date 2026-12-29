/**
 * Runs after tsdown, over what it writes to `dist/`. Three steps:
 *
 * 1. **Rewrite.** The styled `.astro` components tsdown copies from Unframework's output, and a plain
 *    module like the Date Picker's `fieldClass.ts`, import their recipe functions from
 *    `virtual:styleframe`, which only a build with Styleframe's Vite plugin resolves. This points
 *    each of those imports at `dist/styleframe.js`, the recipe module `vite build` emits. It fails
 *    when it rewrote no file. A package with no look, like Inkline Pro's, has none to rewrite.
 * 2. **Prune.** Unframework copies each plain module a component imports into every target's output,
 *    and an `.astro` file runs no client code, so it imports only some of them. This deletes the ones
 *    in `dist/components/` that nothing imports, like the Tooltip's `layer.ts`.
 * 3. **Guard.** It fails, naming the file and the specifier, on any import in `dist/` that a
 *    project installing the package couldn't resolve: a `virtual:` one, or a relative one with no
 *    file behind it. Bare specifiers, like `astro/types`, are the package's dependencies.
 *
 * `pnpm --filter @inkline/astro build` runs it last, from the package's own folder, and so does
 * Inkline Pro's.
 */
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { hasStyled } from "../../shared/config/entries.ts";

const DIST = resolve("dist");
const RECIPES_MODULE = join(DIST, "styleframe.js");
const VIRTUAL_RECIPES = /(\bfrom\s*)(["'])virtual:styleframe\2/g;
/** Static and side-effect imports, `export … from`, and dynamic `import()`. */
const SPECIFIER = /(?:\b(?:import|export)\s[^"'`;]*?\bfrom|\bimport\s*\(?)\s*["']([^"']+)["']/g;
const SCANNED = /\.(?:astro|ts|mts|mjs|js)$/;
/** Vite's order for an extensionless relative path. */
const EXTENSIONS = ["", ".mjs", ".js", ".mts", ".ts"];

const styled = hasStyled(process.cwd());
if (styled && !existsSync(RECIPES_MODULE)) {
	throw new Error(`${RECIPES_MODULE} doesn't exist: run \`vite build && tsdown\` first`);
}

const files = readdirSync(DIST, { recursive: true, encoding: "utf8" })
	.filter((file) => SCANNED.test(file))
	.map((file) => join(DIST, file));

let rewritten = 0;
for (const file of files.filter((file) => /\.(?:astro|ts)$/.test(file))) {
	const source = readFileSync(file, "utf8");
	let path = relative(dirname(file), RECIPES_MODULE);
	if (!path.startsWith(".")) {
		path = `./${path}`;
	}
	const next = source.replaceAll(VIRTUAL_RECIPES, `$1$2${path}$2`);
	if (next !== source) {
		writeFileSync(file, next);
		rewritten++;
	}
}
if (styled && rewritten === 0) {
	throw new Error(`no component in ${DIST} imports \`virtual:styleframe\`: nothing to rewrite`);
}

const isFile = (path: string) => existsSync(path) && statSync(path).isFile();
/** The file a relative import without its extension, or of a folder, leads to. */
const resolveImport = (path: string) =>
	[
		...EXTENSIONS.map((extension) => path + extension),
		...EXTENSIONS.slice(1).map((extension) => join(path, `index${extension}`)),
	].find(isFile);
const importsOf = (file: string) =>
	[...readFileSync(file, "utf8").matchAll(SPECIFIER)].map(([, specifier = ""]) => specifier);
const isRelative = (specifier: string) => /^\.\.?\//.test(specifier);

const imported = new Set(
	files.flatMap((file) =>
		importsOf(file)
			.filter(isRelative)
			.map((specifier) => resolveImport(resolve(dirname(file), specifier))),
	),
);
const unused = files.filter(
	(file) =>
		file.startsWith(join(DIST, "components")) && file.endsWith(".ts") && !imported.has(file),
);
for (const file of unused) {
	rmSync(file);
}

const unresolved: Array<string> = [];
for (const file of files.filter((file) => !unused.includes(file))) {
	for (const specifier of importsOf(file)) {
		if (
			specifier.startsWith("virtual:") ||
			(isRelative(specifier) && !resolveImport(resolve(dirname(file), specifier)))
		) {
			unresolved.push(`${relative(DIST, file)}: "${specifier}"`);
		}
	}
}
if (unresolved.length > 0) {
	throw new Error(
		`${unresolved.length} import(s) in ${DIST} won't resolve in a project that installs the package:\n${unresolved.join("\n")}`,
	);
}
