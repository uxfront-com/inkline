import { resolve } from "node:path";

import { qwikVite } from "@qwik.dev/core/optimizer";
import styleframe from "styleframe/plugin/vite";
import { defineConfig } from "vite";

export default defineConfig(() => {
	return {
		plugins: [
			qwikVite(),
			styleframe({
				entry: resolve(__dirname, "../components/styleframe.config.ts"),
				include: [resolve(__dirname, "../components/src/**/*.styleframe.ts")],
			}),
		],
		build: {
			target: "es2020",
			outDir: "dist",
			lib: {
				entry: {
					index: "./src/index.ts",
					styled: "./src/styled.ts",
				},
				formats: ["es"],
				fileName: (format, entryName) => `${entryName}.qwik.${format === "es" ? "mjs" : "cjs"}`,
				cssFileName: "index",
			},
			rollupOptions: {
				external: [/^@inkline\//, /^@styleframe\/runtime/, "@floating-ui/dom", /^@qwik\.dev\/core/],
				// An app's Qwik optimizer reads only a library's `.qwik.mjs` files. The chunk the two entries
				// share needs that name too, or the app's server can't resolve the handlers in it (Q14).
				//
				// Qwik's plugin names assets `assets/<hash>-<name>`, so the stylesheet gets the fixed name
				// `exports["./css"]` points at here.
				//
				// That chunk's exports keep their names. Shortened, one can come out as `$`, and an app's Qwik
				// optimizer takes a call to a `$` import for its own marker, which breaks the app's server.
				output: {
					minifyInternalExports: false,
					chunkFileNames: "build/[name].qwik.mjs",
					assetFileNames: (asset: { names: Array<string> }) =>
						asset.names.some((name) => name.endsWith(".css"))
							? "index.css"
							: "assets/[hash]-[name].[ext]",
				},
			},
		},
	};
});
