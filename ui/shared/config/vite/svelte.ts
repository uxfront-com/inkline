import { svelte } from "@sveltejs/vite-plugin-svelte";
import type { UserConfigFnObject } from "vite";
import { defineConfig } from "vite";

import { entries } from "../entries.ts";
import { EXTERNAL, recipes } from "./library.ts";

/** The mode of the second build, `vite build --mode server`, which compiles the components for SSR. */
const SERVER = "server";

/**
 * The Vite build of a Svelte package, from its folder.
 *
 * The package ships each entry twice: a client build (`<entry>.js`) and a server build
 * (`<entry>.server.js`), and `exports` picks one under the conditions Svelte's own runtime uses.
 */
export function viteConfig(dir: string): UserConfigFnObject {
	return defineConfig(({ mode }) => ({
		root: dir,
		plugins: [svelte(), recipes(dir)],
		build: {
			// The server build compiles for SSR, and writes beside the client one.
			ssr: mode === SERVER,
			emptyOutDir: mode !== SERVER,
			lib: {
				entry: entries(dir, "./src"),
				formats: ["es"],
				fileName: (_format, entryName) => `${entryName}.js`,
				cssFileName: "index",
			},
			rollupOptions: {
				external: [...EXTERNAL, "svelte", /^svelte\//],
				// An SSR build ignores `lib.fileName`, so both builds name their files here.
				output:
					mode === SERVER
						? { entryFileNames: "[name].server.js", chunkFileNames: "[name]-[hash].server.js" }
						: { entryFileNames: "[name].js", chunkFileNames: "[name]-[hash].js" },
			},
		},
	}));
}
