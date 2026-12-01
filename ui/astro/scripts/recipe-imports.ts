/**
 * Runs after tsdown, over what it writes to `dist/`. Two steps:
 *
 * 1. **Rewrite.** The styled `.astro` components tsdown copies from Unframework's output import their
 *    recipe functions from `virtual:styleframe`, which only a build with Styleframe's Vite plugin
 *    resolves. This points each of those imports at `dist/styleframe.js`, the recipe module
 *    `vite build` emits. It fails when it rewrote no file.
 * 2. **Guard.** It fails, naming the file and the specifier, on any import in `dist/` that a
 *    project installing the package couldn't resolve: a `virtual:` one, or a relative one with no
 *    file behind it. Bare specifiers, like `astro/types`, are the package's dependencies.
 *
 * `pnpm --filter @inkline/astro build` runs it last.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const DIST = resolve(import.meta.dirname, "../dist");
const RECIPES_MODULE = join(DIST, "styleframe.js");
const VIRTUAL_RECIPES = /(\bfrom\s*)(["'])virtual:styleframe\2/g;
/** Static and side-effect imports, `export … from`, and dynamic `import()`. */
const SPECIFIER = /(?:\b(?:import|export)\s[^"'`;]*?\bfrom|\bimport\s*\(?)\s*["']([^"']+)["']/g;
const SCANNED = /\.(?:astro|ts|mts|mjs|js)$/;
/** Vite's order for an extensionless relative path. */
const EXTENSIONS = ["", ".mjs", ".js", ".mts", ".ts"];

if (!existsSync(RECIPES_MODULE)) {
	throw new Error(`${RECIPES_MODULE} doesn't exist: run \`vite build && tsdown\` first`);
}

const files = readdirSync(DIST, { recursive: true, encoding: "utf8" })
	.filter((file) => SCANNED.test(file))
	.map((file) => join(DIST, file));

let rewritten = 0;
for (const file of files.filter((file) => file.endsWith(".astro"))) {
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
if (rewritten === 0) {
	throw new Error(
		`no \`.astro\` file in ${DIST} imports \`virtual:styleframe\`: nothing to rewrite`,
	);
}

const isFile = (path: string) => existsSync(path) && statSync(path).isFile();
const resolves = (path: string) =>
	EXTENSIONS.some((extension) => isFile(path + extension)) ||
	EXTENSIONS.slice(1).some((extension) => isFile(join(path, `index${extension}`)));

const unresolved: Array<string> = [];
for (const file of files) {
	for (const [, specifier = ""] of readFileSync(file, "utf8").matchAll(SPECIFIER)) {
		const relativeSpecifier = specifier.startsWith("./") || specifier.startsWith("../");
		if (
			specifier.startsWith("virtual:") ||
			(relativeSpecifier && !resolves(resolve(dirname(file), specifier)))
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
