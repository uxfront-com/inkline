import { resolve } from "node:path";

import styleframe from "styleframe/plugin/vite";
import solid from "vite-plugin-solid";
import { defineConfig } from "vitest/config";

/** The mode of the second build, `vite build --mode server`, which compiles the components for SSR. */
const SERVER = "server";

// The package ships each entry twice: a client build (`<entry>.js`) and a server build
// (`<entry>.server.js`), and `exports` picks one under the conditions `solid-js/web` uses. Both are
// hydratable, so a page the server build renders hydrates with the client build.
export default defineConfig(({ mode }) => ({
	plugins: [
		// The package's tests read its build in Node, and need no Solid compiler. Under Vitest,
		// vite-plugin-solid adds jest-dom as a setup file that doesn't resolve from this package.
		...(process.env.VITEST ? [] : [solid({ ssr: true })]),
		styleframe({
			entry: resolve(__dirname, "../components/styleframe.config.ts"),
			include: [resolve(__dirname, "../components/src/**/*.styleframe.ts")],
		}),
	],
	build: {
		// The server build compiles for SSR, and writes beside the client one.
		ssr: mode === SERVER,
		emptyOutDir: mode !== SERVER,
		lib: {
			entry: {
				index: "./src/index.ts",
				styled: "./src/styled.ts",
			},
			formats: ["es"],
			fileName: (_format, entryName) => `${entryName}.js`,
			cssFileName: "index",
		},
		rollupOptions: {
			external: [
				/^@inkline\//,
				/^@styleframe\/runtime/,
				"@floating-ui/dom",
				"solid-js",
				/^solid-js\//,
			],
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
