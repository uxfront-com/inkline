import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

import type { UserConfig } from "tsdown";

import { entries, hasStyled } from "../entries.ts";

/** Unframework's output, from a package's folder. */
const OUTPUT = "../components/dist/astro";

/**
 * The tsdown build of an Astro package, from its folder.
 *
 * Runs after `vite build`, which writes the stylesheet and the recipe module this copies (see
 * `vite.config.ts`). `scripts/recipe-imports.ts` runs next, over what this writes.
 */
export function tsdownConfig(dir: string): UserConfig {
	return {
		cwd: dir,
		entry: entries(dir, OUTPUT),
		deps: { neverBundle: [/\.astro$/, /^@inkline\//] },
		copy: [
			// The `.astro` components, with the type modules their frontmatter imports.
			...(hasStyled(dir)
				? [
						{ from: `${OUTPUT}/components`, to: "dist" },
						{ from: `${OUTPUT}/recipes.ts`, to: "dist" },
						// The listbox's rows, which the Select and the Combobox draw their options and groups from
						// on the server too.
						{ from: `${OUTPUT}/options/listbox.ts`, to: "dist/options" },
						{ from: "./.styleframe/css/index.css", to: "dist/" },
						{ from: "./.styleframe/css/styleframe.js", to: "dist/" },
					]
				: behavior(dir)),
			// The Unframework helpers the components import, like `_unframework/scopeAttributes`.
			...(existsSync(resolve(dir, OUTPUT, "_unframework"))
				? [{ from: `${OUTPUT}/_unframework`, to: "dist" }]
				: []),
		],
	};
}

/** Each family without its look, for a package that exports the behavior alone. */
function behavior(dir: string): Array<{ from: string; to: string }> {
	return readdirSync(resolve(dir, OUTPUT, "components")).flatMap((family) =>
		readdirSync(resolve(dir, OUTPUT, "components", family))
			.filter((name) => name !== "styled")
			.map((name) => ({
				from: `${OUTPUT}/components/${family}/${name}`,
				to: `dist/components/${family}`,
			})),
	);
}
