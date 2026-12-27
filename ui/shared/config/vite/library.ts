import { resolve } from "node:path";

import styleframe from "styleframe/plugin/vite";
import type { Plugin } from "vite";

/** Styleframe's plugin, over the recipes of the `ui/components` beside a framework package. */
export function recipes(dir: string): Plugin | Array<Plugin> {
	return styleframe({
		entry: resolve(dir, "../components/styleframe.config.ts"),
		include: [resolve(dir, "../components/src/**/*.styleframe.ts")],
	});
}

/** The two entries of a framework package, from its own folder. */
export const ENTRIES = { index: "./src/index.ts", styled: "./src/styled.ts" };

/** What every framework package that runs in the page imports and leaves out of its build. */
export const EXTERNAL: Array<string | RegExp> = [
	/^@inkline\//,
	/^@styleframe\/runtime/,
	"@floating-ui/dom",
];
