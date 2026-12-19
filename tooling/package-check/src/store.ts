/**
 * One store for both entries: `toast()` from `.` has to reach the Toaster from `./styled`, so the two
 * entries of a built package share one copy of `toast.ts`'s module, the list every Toaster reads.
 *
 * It's checked on the built files, since the store isn't exported and a server render stores nothing.
 * A build emits each module once, so the entries share one store when `toast.ts`'s code is in exactly
 * one file that the two reach. A styled entry built on its own would hold a copy of its own, and would
 * reach no file with `toast()` in it, since it doesn't export `toast()`. A server build is the
 * exception: a framework that runs no effects on a server can leave the store out of the styled
 * entry's server build, which is fine, since `toast()` stores nothing there.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import type { Exports } from "./exports.ts";
import { CONDITION_SETS, resolveExport, side } from "./exports.ts";

/** Static and side-effect imports, `export … from`, and dynamic `import()`. */
export const SPECIFIER =
	/(?:\b(?:import|export)\s[^"'`;]*?\bfrom|\bimport\s*\(?)\s*["']([^"']+)["']/g;
/** The extensions a built entry's relative import may leave out, in Vite's order. */
const EXTENSIONS = ["", ".mjs", ".js", ".ts"];

/**
 * A text only `toast()` holds, which minifiers keep: its first warning, read from `toast.ts` so the
 * check follows it.
 */
export function storeMarker(source: string): string {
	const marker = /console\.warn\(\s*"(\[toast\][^"]+)"/.exec(source)?.[1];
	if (!marker) {
		throw new Error('toast.ts has no `console.warn("[toast] …")` to find its code by');
	}
	return marker;
}

/**
 * The files a package's entry reaches under a condition set, through relative imports and imports
 * of the package by its own name.
 */
export function reachable(
	root: string,
	name: string,
	exports: Exports | undefined,
	entry: string,
	conditions: Array<string>,
): Set<string> {
	const seen = new Set<string>();
	const start = resolveExport(exports, entry, conditions);
	const queue = start ? [join(root, start)] : [];
	for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
		if (seen.has(file) || !isFile(file)) {
			continue;
		}
		seen.add(file);
		for (const [, specifier = ""] of readFileSync(file, "utf8").matchAll(SPECIFIER)) {
			if (specifier.startsWith(".")) {
				const target = EXTENSIONS.map(
					(extension) => resolve(dirname(file), specifier) + extension,
				).find(isFile);
				if (target && !relative(root, target).startsWith("..")) {
					queue.push(target);
				}
			} else if (specifier === name || specifier.startsWith(`${name}/`)) {
				const target = resolveExport(exports, `.${specifier.slice(name.length)}`, conditions);
				if (target) {
					queue.push(join(root, target));
				}
			}
		}
	}
	return seen;
}

/** What breaks the one store `.` and `./styled` share, under each condition set. */
export function storeProblems(
	root: string,
	manifest: { name: string; exports?: Record<string, Exports> },
	marker: string,
): Array<string> {
	const problems: Array<string> = [];
	for (const [set, conditions] of Object.entries(CONDITION_SETS)) {
		const base = reachable(root, manifest.name, manifest.exports, ".", conditions);
		const styled = reachable(root, manifest.name, manifest.exports, "./styled", conditions);
		const copies = [...new Set([...base, ...styled])].filter((file) =>
			readFileSync(file, "utf8").includes(marker),
		);
		const names = copies.map((file) => relative(root, file)).join(", ");
		if (copies.length !== 1) {
			problems.push(
				`store under ${set}: toast() is in ${copies.length} files the entries reach${names ? ` (${names})` : ""}, not 1`,
			);
			continue;
		}
		const [store = ""] = copies;
		if (!base.has(store)) {
			problems.push(`store under ${set}: "." doesn't reach toast() in ${names}`);
		}
		const styledTarget = resolveExport(manifest.exports, "./styled", conditions) ?? "";
		if (side(styledTarget) === "client" && !styled.has(store)) {
			problems.push(
				`store under ${set}: "./styled" doesn't reach toast()'s store in ${names}, so its Toaster has a store of its own`,
			);
		}
	}
	return problems;
}

function isFile(path: string): boolean {
	return existsSync(path) && statSync(path).isFile();
}
