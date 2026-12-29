import type { UserConfig } from "tsdown";

import { entries } from "../entries.ts";

/**
 * The tsdown build of a Svelte package, from its folder.
 *
 * Runs after `scripts/declarations.ts`, and bundles the declarations it writes to `dist/.svelte2tsx/`
 * into one file per entry, beside the Vite builds' output.
 */
export function tsdownConfig(dir: string): UserConfig {
	return {
		cwd: dir,
		entry: entries(dir, "./dist/.svelte2tsx", ".d.ts"),
		dts: { dtsOnly: true, resolver: "tsc" },
		deps: { neverBundle: [/^svelte($|\/)/] },
		clean: false,
	};
}
