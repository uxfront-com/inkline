import type { UserConfig } from "vite";

import { recipes } from "./library.ts";

/** The Vite build of an Astro package, from its folder. */
export function viteConfig(dir: string): UserConfig {
	return {
		root: dir,
		plugins: [recipes(dir)],
		// Astro ships through tsdown (`tsdown.config.ts`), which never runs Vite plugins — so the
		// styleframe plugin cannot extract the stylesheet or serve `virtual:styleframe` there the way it
		// does for the other frameworks. `vite build` runs first over two entries: a CSS-only one that
		// produces the stylesheet, and one that emits the recipe functions the styled components import.
		// tsdown's `copy` lifts them into `dist/index.css` and `dist/styleframe.js`.
		build: {
			outDir: ".styleframe/css",
			lib: {
				entry: { css: "./src/css.ts", styleframe: "./src/styleframe.ts" },
				formats: ["es"],
				fileName: (_format, entryName) => `${entryName}.js`,
				cssFileName: "index",
			},
		},
	};
}
