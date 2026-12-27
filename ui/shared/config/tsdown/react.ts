import type { UserConfig } from "tsdown";

/**
 * The tsdown build of a React package, from its folder.
 *
 * Runs after `vite build`, and writes only the declarations of its two entries, beside its output.
 */
export function tsdownConfig(dir: string): UserConfig {
	return {
		cwd: dir,
		entry: {
			index: "../components/dist/react/index.ts",
			styled: "../components/dist/react/styled.ts",
		},
		dts: { dtsOnly: true },
		clean: false,
	};
}
