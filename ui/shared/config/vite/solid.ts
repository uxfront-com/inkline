import solid from "vite-plugin-solid";
import type { ViteUserConfigFnObject } from "vitest/config";
import { defineConfig } from "vitest/config";

import { entries } from "../entries.ts";
import { EXTERNAL, recipes } from "./library.ts";

/** The mode of the second build, `vite build --mode server`, which compiles the components for SSR. */
const SERVER = "server";

/**
 * The Vite build of a Solid package, from its folder.
 *
 * The package ships each entry twice: a client build (`<entry>.js`) and a server build
 * (`<entry>.server.js`), and `exports` picks one under the conditions `solid-js/web` uses. Both are
 * hydratable, so a page the server build renders hydrates with the client build.
 */
export function viteConfig(dir: string): ViteUserConfigFnObject {
	return defineConfig(({ mode }) => ({
		root: dir,
		plugins: [
			// The package's tests read its build in Node, and need no Solid compiler. Under Vitest,
			// vite-plugin-solid adds jest-dom as a setup file that doesn't resolve from this package.
			...(process.env.VITEST ? [] : [solid({ ssr: true })]),
			recipes(dir),
		],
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
				external: [...EXTERNAL, "solid-js", /^solid-js\//],
				// An SSR build ignores `lib.fileName`, so both builds name their files here.
				output:
					mode === SERVER
						? { entryFileNames: "[name].server.js", chunkFileNames: "[name]-[hash].server.js" }
						: { entryFileNames: "[name].js", chunkFileNames: "[name]-[hash].js" },
			},
		},
		// `test/model-echo.test.ts` renders the build in jsdom, which needs Solid's browser build, not the
		// server build Node resolves by default.
		resolve: process.env.VITEST ? { conditions: ["browser", "development"] } : undefined,
		test: { server: { deps: { inline: [/solid-js/] } } },
	}));
}
