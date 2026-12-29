/**
 * Writes Styleframe's type declarations to `.styleframe/`, as Styleframe's Vite plugin does when it
 * starts. `tsconfig.json` types `virtual:styleframe` only through them, so the styled components and
 * the `*.styleframe.ts` files type-check only once they exist. `unframework build` never runs the
 * plugin, so `pnpm --filter @inkline/components build` runs this first.
 *
 * It loads the configuration as `scripts/recipes.ts` does, and fails when Styleframe's transpiler
 * returns no files. Run it with `node scripts/styleframe-types.ts` from `ui/components`. Folders
 * named after it take the place of `ui/components`: the first gets the declarations, of the recipes
 * in all of them. `pro/components` names itself and the free components its own are built on.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { ROOT, transpileTypes } from "./recipes.ts";

/** Writes the declarations to `outDir`, and returns the names of the files it wrote. */
export async function writeStyleframeTypes(
	outDir: string,
	folders?: [string, ...Array<string>],
): Promise<Array<string>> {
	const files = await transpileTypes(folders);
	if (files.length === 0) {
		throw new Error("Styleframe's transpiler wrote no type declarations");
	}
	mkdirSync(outDir, { recursive: true });
	for (const file of files) {
		writeFileSync(join(outDir, file.name), file.content);
	}
	return files.map((file) => file.name);
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
	const [folder = ROOT, ...bases] = process.argv.slice(2).map((path) => resolve(path));
	const outDir = join(folder, ".styleframe");
	const names = await writeStyleframeTypes(outDir, [folder, ...bases]);
	const dir = relative(process.cwd(), outDir);
	console.log(`Wrote ${names.map((name) => join(dir, name)).join(", ")}`);
}
