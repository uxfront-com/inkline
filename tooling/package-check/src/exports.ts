/**
 * Resolves a package's `exports` the way Node does: under a set of conditions, the first key of a
 * conditions object that is in the set, or is `default`, wins, and a nested object that resolves to
 * nothing lets the search go on to the next key.
 */

export type Exports = string | null | Array<Exports> | { [key: string]: Exports };

/** The condition sets the manifest stage resolves each entry under, in Node's first-match order. */
export const CONDITION_SETS: Record<string, Array<string>> = {
	"Node SSR": ["node", "import", "default"],
	"Vite client": ["browser", "import", "module", "default"],
	"Cloudflare workerd": ["workerd", "worker", "browser", "import", "default"],
	Deno: ["deno", "import", "default"],
	"neutral bundler": ["import", "module", "default"],
};

/** The target of `subpath` in a manifest's `exports`, or `undefined` when nothing matches. */
export function resolveExport(
	exports: Exports | undefined,
	subpath: string,
	conditions: Array<string>,
): string | undefined {
	const isSubpathMap =
		exports !== null &&
		typeof exports === "object" &&
		!Array.isArray(exports) &&
		Object.keys(exports).some((key) => key.startsWith("."));
	const target = isSubpathMap
		? (exports as Record<string, Exports>)[subpath]
		: subpath === "."
			? exports
			: undefined;
	return resolveTarget(target, conditions);
}

function resolveTarget(target: Exports | undefined, conditions: Array<string>): string | undefined {
	if (typeof target === "string") {
		return target;
	}
	if (Array.isArray(target)) {
		for (const item of target) {
			const resolved = resolveTarget(item, conditions);
			if (resolved !== undefined) {
				return resolved;
			}
		}
		return undefined;
	}
	if (target && typeof target === "object") {
		for (const [key, value] of Object.entries(target)) {
			if (key === "default" || conditions.includes(key)) {
				const resolved = resolveTarget(value, conditions);
				if (resolved !== undefined) {
					return resolved;
				}
			}
		}
	}
	return undefined;
}

/** Which side a built file runs on, by its name: a server build has `server` in its path. */
export function side(file: string): "server" | "client" {
	return /server/.test(file) ? "server" : "client";
}
