import { resolve } from "node:path";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import styleframe from "styleframe/plugin/vite";
import { defineConfig } from "vite";

/** The mode of the second build, `vite build --mode server`, which compiles the components for SSR. */
const SERVER = "server";

// The package ships each entry twice: a client build (`<entry>.js`) and a server build
// (`<entry>.server.js`), and `exports` picks one under the conditions Svelte's own runtime uses.
export default defineConfig(({ mode }) => ({
	plugins: [
		svelte(),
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
			external: [/^@inkline\//, /^@styleframe\/runtime/, "@floating-ui/dom", "svelte", /^svelte\//],
			// An SSR build ignores `lib.fileName`, so both builds name their files here.
			output:
				mode === SERVER
					? { entryFileNames: "[name].server.js", chunkFileNames: "[name]-[hash].server.js" }
					: { entryFileNames: "[name].js", chunkFileNames: "[name]-[hash].js" },
		},
	},
}));
