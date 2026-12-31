import type { UserConfig } from "tsdown";

import { entries } from "../entries.ts";

/**
 * The tsdown build of a React package, from its folder.
 *
 * Runs after `vite build`, and writes only the declarations of its two entries, beside its output.
 */
export function tsdownConfig(dir: string): UserConfig {
	return {
		cwd: dir,
		entry: entries(dir, "../components/dist/react"),
		dts: { dtsOnly: true },
		clean: false,
	};
}
