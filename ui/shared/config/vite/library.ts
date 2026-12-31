import { resolve } from "node:path";

import styleframe from "styleframe/plugin/vite";
import type { Plugin } from "vite";

import { hasStyled } from "../entries.ts";

/**
 * Styleframe's plugin, over the recipes of the components beside a framework package, or nothing for
 * a package with no look.
 */
export function recipes(dir: string): Plugin | Array<Plugin> {
	if (!hasStyled(dir)) {
		return [];
	}
	return styleframe({
		entry: resolve(dir, "../components/styleframe.config.ts"),
		include: [resolve(dir, "../components/src/**/*.styleframe.ts")],
	});
}

/** What every framework package that runs in the page imports and leaves out of its build. */
export const EXTERNAL: Array<string | RegExp> = [
	/^@inkline\//,
	/^@styleframe\/runtime/,
	"@floating-ui/dom",
];
