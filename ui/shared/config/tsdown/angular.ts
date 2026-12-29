import type { UserConfig } from "tsdown";

import { entries } from "../entries.ts";

/**
 * The tsdown build of an Angular package, from its folder.
 *
 * Runs after `ngc -p tsconfig.types.json`, and bundles the declarations it writes to `dist/.ngc/` into
 * one file per entry, beside the Vite build's output.
 */
export function tsdownConfig(dir: string): UserConfig {
	return {
		cwd: dir,
		entry: entries(dir, "./dist/.ngc", ".d.ts"),
		dts: { dtsOnly: true, tsconfig: "tsconfig.types.json", resolver: "tsc" },
		deps: { neverBundle: [/^@angular\//] },
		clean: false,
	};
}
