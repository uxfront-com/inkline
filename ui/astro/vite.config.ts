import { resolve } from "node:path";

import styleframe from "styleframe/plugin/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		styleframe({
			entry: resolve(__dirname, "../components/styleframe.config.ts"),
			include: [resolve(__dirname, "../components/src/**/*.styleframe.ts")],
		}),
	],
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
});
