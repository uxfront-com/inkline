import type { UserConfig } from "tsdown";

/**
 * The tsdown build of a Qwik package, from its folder.
 *
 * Runs after `vite build`, and writes only the declarations of its two entries, beside its output.
 */
export function tsdownConfig(dir: string): UserConfig {
	return {
		cwd: dir,
		entry: {
			index: "../components/dist/qwik/index.ts",
			styled: "../components/dist/qwik/styled.ts",
		},
		dts: { dtsOnly: true },
		clean: false,
	};
}
