import type { UserConfig } from "tsdown";

/**
 * The tsdown build of a Svelte package, from its folder.
 *
 * Runs after `scripts/declarations.ts`, and bundles the declarations it writes to `dist/.svelte2tsx/`
 * into one file per entry, beside the Vite builds' output.
 */
export function tsdownConfig(dir: string): UserConfig {
	return {
		cwd: dir,
		entry: {
			index: "./dist/.svelte2tsx/index.d.ts",
			styled: "./dist/.svelte2tsx/styled.d.ts",
		},
		dts: { dtsOnly: true, resolver: "tsc" },
		deps: { neverBundle: [/^svelte($|\/)/] },
		clean: false,
	};
}
