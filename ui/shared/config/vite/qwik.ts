import { qwikVite } from "@qwik.dev/core/optimizer";
import type { UserConfig } from "vite";

import { entries } from "../entries.ts";
import { EXTERNAL, recipes } from "./library.ts";

/** The Vite build of a Qwik package, from its folder. */
export function viteConfig(dir: string): UserConfig {
	return {
		root: dir,
		plugins: [qwikVite(), recipes(dir)],
		build: {
			target: "es2020",
			outDir: "dist",
			lib: {
				entry: entries(dir, "./src"),
				formats: ["es"],
				fileName: (format, entryName) => `${entryName}.qwik.${format === "es" ? "mjs" : "cjs"}`,
				cssFileName: "index",
			},
			rollupOptions: {
				external: [...EXTERNAL, /^@qwik\.dev\/core/],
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
}
