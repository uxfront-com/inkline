import type { UserConfig } from "tsdown";

import { entries } from "../entries.ts";

/**
 * The tsdown build of a Vue package, from its folder.
 *
 * Runs after `vite build`, and writes only the declarations of its two entries, beside its output,
 * through vue-tsc.
 */
export function tsdownConfig(dir: string): UserConfig {
	return {
		cwd: dir,
		entry: entries(dir, "../components/dist/vue"),
		dts: { dtsOnly: true, tsc: { vue: true } },
		// Vue's own types, which its declarations name through `vue`'s re-exports, stay imports.
		deps: { neverBundle: [/^vue$/, /^@vue\//] },
		clean: false,
	};
}
